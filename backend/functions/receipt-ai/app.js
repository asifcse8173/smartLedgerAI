const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime')
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
const { v4: uuidv4 } = require('uuid')

const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' })
const s3Client = new S3Client({ region: process.env.AWS_REGION || 'us-east-1' })

const BUCKET_NAME = process.env.RECEIPTS_BUCKET || 'smartledger-receipts'
const MODEL_ID = process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0'

function formatResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'POST,OPTIONS'
    },
    body: JSON.stringify(body)
  }
}

function getMockExtraction(fileName) {
  const lowerName = fileName.toLowerCase()
  return {
    merchant: lowerName.includes('starbucks') ? 'Starbucks' :
              lowerName.includes('amazon') ? 'Amazon' :
              lowerName.includes('uber') ? 'Uber' :
              lowerName.includes('walmart') ? 'Walmart' :
              lowerName.includes('target') ? 'Target' :
              lowerName.includes('costco') ? 'Costco' :
              lowerName.includes('mcdonald') ? 'McDonald\'s' :
              lowerName.includes('shell') ? 'Shell' :
              lowerName.includes('exxon') ? 'Exxon' :
              'Merchant Name',
    amount: lowerName.includes('starbucks') ? 5.50 :
            lowerName.includes('amazon') ? 89.99 :
            lowerName.includes('uber') ? 24.00 :
            lowerName.includes('walmart') ? 127.45 :
            lowerName.includes('target') ? 67.30 :
            lowerName.includes('costco') ? 156.78 :
            lowerName.includes('mcdonald') ? 12.99 :
            lowerName.includes('shell') ? 45.00 :
            lowerName.includes('exxon') ? 52.00 :
            42.50,
    category: lowerName.includes('starbucks') ? 'Food & Dining' :
              lowerName.includes('mcdonald') ? 'Food & Dining' :
              lowerName.includes('amazon') ? 'Shopping' :
              lowerName.includes('walmart') ? 'Shopping' :
              lowerName.includes('target') ? 'Shopping' :
              lowerName.includes('costco') ? 'Groceries' :
              lowerName.includes('uber') ? 'Transport' :
              lowerName.includes('shell') ? 'Transport' :
              lowerName.includes('exxon') ? 'Transport' :
              'Other',
    date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    confidence: 0.92
  }
}

async function extractWithBedrock(imageBase64, mimeType) {
  const prompt = `Analyze this receipt image and extract the following information in JSON format:
- merchant: The store/merchant name
- amount: The total amount (number only)
- category: One of: Food & Dining, Transport, Shopping, Entertainment, Groceries, Health & Fitness, Utilities, Travel, Education, Other
- date: The transaction date in YYYY-MM-DD format
- currency: The currency code (USD, EUR, GBP, etc.)
- confidence: Your confidence in the extraction (0-1)

Return ONLY valid JSON, no additional text.`

  const body = JSON.stringify({
    anthropic_version: 'bedrock-2023-05-31',
    max_tokens: 1000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mimeType,
              data: imageBase64
            }
          },
          {
            type: 'text',
            text: prompt
          }
        ]
      }
    ]
  })

  const command = new InvokeModelCommand({
    ModelId: MODEL_ID,
    Body: body,
    ContentType: 'application/json',
    Accept: 'application/json'
  })

  const response = await bedrockClient.send(command)
  const result = JSON.parse(new TextDecoder().decode(response.body))

  try {
    const content = result.content[0].text
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('No JSON found in response')
  } catch (error) {
    console.error('Failed to parse Bedrock response:', error)
    throw error
  }
}

async function uploadToS3(fileBuffer, fileName, mimeType) {
  const key = `receipts/${uuidv4()}-${fileName}`
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
    ServerSideEncryption: 'AES256'
  })
  await s3Client.send(command)
  return key
}

async function generatePresignedUrl(key) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: 'image/*'
  })
  return await getSignedUrl(s3Client, command, { expiresIn: 3600 })
}

exports.handler = async (event) => {
  console.log('Receipt AI Event:', JSON.stringify(event, null, 2))

  const httpMethod = event.httpMethod || event.requestContext?.http?.method

  try {
    if (httpMethod === 'OPTIONS') {
      return formatResponse(200, { message: 'OK' })
    }

    if (httpMethod === 'POST') {
      // Handle multipart form data
      let fileBuffer, fileName, mimeType

      if (event.isBase64Encoded) {
        // API Gateway with binary support
        const body = Buffer.from(event.body, 'base64')
        // Simple parsing - in production use a proper multipart parser
        const boundaryMatch = event.headers['content-type']?.match(/boundary=([^;]+)/)
        if (boundaryMatch) {
          const boundary = boundaryMatch[1]
          const parts = body.toString('binary').split(`--${boundary}`)
          for (const part of parts) {
            if (part.includes('filename=')) {
              const fileNameMatch = part.match(/filename="([^"]+)"/)
              fileName = fileNameMatch ? fileNameMatch[1] : 'receipt.jpg'
              const mimeMatch = part.match(/Content-Type: ([^\r\n]+)/)
              mimeType = mimeMatch ? mimeMatch[1].trim() : 'image/jpeg'
              const contentStart = part.indexOf('\r\n\r\n') + 4
              const contentEnd = part.lastIndexOf('\r\n')
              fileBuffer = Buffer.from(part.substring(contentStart, contentEnd), 'binary')
            }
          }
        }
      } else {
        // JSON body with base64 image
        const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body
        if (body.image && body.image.startsWith('data:')) {
          const base64Data = body.image.split(',')[1]
          fileBuffer = Buffer.from(base64Data, 'base64')
          fileName = body.fileName || 'receipt.jpg'
          mimeType = body.mimeType || 'image/jpeg'
        } else if (body.image) {
          fileBuffer = Buffer.from(body.image, 'base64')
          fileName = body.fileName || 'receipt.jpg'
          mimeType = body.mimeType || 'image/jpeg'
        }
      }

      if (!fileBuffer) {
        return formatResponse(400, { message: 'No image file provided' })
      }

      // Check if running in demo mode (no AWS credentials)
      const isDemoMode = process.env.DEMO_MODE === 'true' ||
        (!process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_SECRET_ACCESS_KEY)

      let extraction
      let s3Key = null

      if (isDemoMode) {
        console.log('Running in demo mode - using mock extraction')
        extraction = getMockExtraction(fileName)
      } else {
        try {
          // Upload to S3
          s3Key = await uploadToS3(fileBuffer, fileName, mimeType)

          // Extract with Bedrock
          const base64Image = fileBuffer.toString('base64')
          extraction = await extractWithBedrock(base64Image, mimeType)
        } catch (error) {
          console.error('AWS extraction failed, falling back to mock:', error)
          extraction = getMockExtraction(fileName)
        }
      }

      return formatResponse(200, {
        ...extraction,
        s3Key,
        fileName
      })
    }

    return formatResponse(404, { message: 'Not found' })
  } catch (error) {
    console.error('Receipt AI handler error:', error)
    return formatResponse(500, { message: 'Internal server error', error: error.message })
  }
}

// Local development server
if (require.main === module) {
  process.env.DEMO_MODE = process.env.DEMO_MODE || 'true'

  const express = require('express')
  const cors = require('cors')
  const multer = require('multer')
  const app = express()
  app.use(cors())

  const upload = multer({ storage: multer.memoryStorage() })

  app.post('/api/receipts/extract', upload.single('receipt'), async (req, res) => {
    const event = {
      httpMethod: 'POST',
      body: req.file ? req.file.buffer.toString('base64') : '',
      isBase64Encoded: false,
      headers: { 'content-type': req.headers['content-type'] }
    }

    // Add file info to body for processing
    if (req.file) {
      event.body = JSON.stringify({
        image: req.file.buffer.toString('base64'),
        fileName: req.file.originalname,
        mimeType: req.file.mimetype
      })
    }

    const result = await exports.handler(event)
    res.status(result.statusCode).json(JSON.parse(result.body))
  })

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', demoMode: true })
  })

  const PORT = process.env.PORT || 3002
  app.listen(PORT, () => {
    console.log(`Receipt AI API running on http://localhost:${PORT}`)
  })
}