const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, DeleteCommand, ScanCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb')
const { v4: uuidv4 } = require('uuid')

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' })
const docClient = DynamoDBDocumentClient.from(client)
const TABLE_NAME = process.env.EXPENSES_TABLE || 'SmartLedgerExpenses'
const demoExpenses = []

function isDemoMode() {
  return process.env.DEMO_MODE === 'true'
}

function generateId() {
  return uuidv4()
}

function validateExpense(expense) {
  const errors = []
  if (!expense.merchant || !expense.merchant.trim()) {
    errors.push('Merchant name is required')
  }
  if (!expense.amount || isNaN(expense.amount) || Number(expense.amount) <= 0) {
    errors.push('Valid amount is required')
  }
  if (!expense.date) {
    errors.push('Date is required')
  }
  if (!expense.category) {
    errors.push('Category is required')
  }
  return errors
}

function formatResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    },
    body: JSON.stringify(body)
  }
}

async function getExpenses(userId = 'demo-user') {
  if (isDemoMode()) {
    return demoExpenses
      .filter(expense => expense.userId === userId)
      .sort((a, b) => b.date.localeCompare(a.date))
  }

  try {
    const command = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      },
      ScanIndexForward: false
    })
    const result = await docClient.send(command)
    return result.Items || []
  } catch (error) {
    console.error('Error getting expenses:', error)
    throw error
  }
}

async function getExpense(id, userId = 'demo-user') {
  if (isDemoMode()) {
    return demoExpenses.find(expense => expense.userId === userId && expense.id === id)
  }

  try {
    const command = new GetCommand({
      TableName: TABLE_NAME,
      Key: { userId, id }
    })
    const result = await docClient.send(command)
    return result.Item
  } catch (error) {
    console.error('Error getting expense:', error)
    throw error
  }
}

async function createExpense(expense, userId = 'demo-user') {
  const id = generateId()
  const timestamp = new Date().toISOString()

  const item = {
    userId,
    id,
    merchant: expense.merchant.trim(),
    amount: Number(expense.amount),
    category: expense.category,
    date: expense.date,
    currency: expense.currency || 'USD',
    notes: expense.notes?.trim() || '',
    createdAt: timestamp,
    updatedAt: timestamp
  }

  if (isDemoMode()) {
    demoExpenses.push(item)
    return item
  }

  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: item
  })

  await docClient.send(command)
  return item
}

async function updateExpense(id, expense, userId = 'demo-user') {
  const allowedFields = ['merchant', 'amount', 'category', 'date', 'currency', 'notes']

  if (isDemoMode()) {
    const existingExpense = demoExpenses.find(item => item.userId === userId && item.id === id)
    if (!existingExpense) {
      return undefined
    }

    const updatedFields = {}
    allowedFields.forEach(field => {
      if (expense[field] !== undefined) {
        updatedFields[field] = field === 'amount' ? Number(expense[field]) : expense[field]
      }
    })
    Object.assign(existingExpense, updatedFields, { updatedAt: new Date().toISOString() })
    return existingExpense
  }

  const timestamp = new Date().toISOString()

  const updateExpressions = []
  const expressionAttributeNames = {}
  const expressionAttributeValues = { ':updatedAt': timestamp }

  allowedFields.forEach(field => {
    if (expense[field] !== undefined) {
      updateExpressions.push(`#${field} = :${field}`)
      expressionAttributeNames[`#${field}`] = field
      expressionAttributeValues[`:${field}`] = field === 'amount' ? Number(expense[field]) : expense[field]
    }
  })

  if (updateExpressions.length === 0) {
    throw new Error('No valid fields to update')
  }

  updateExpressions.push('#updatedAt = :updatedAt')
  expressionAttributeNames['#updatedAt'] = 'updatedAt'

  const command = new UpdateCommand({
    TableName: TABLE_NAME,
    Key: { userId, id },
    UpdateExpression: `SET ${updateExpressions.join(', ')}`,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
    ReturnValues: 'ALL_NEW'
  })

  const result = await docClient.send(command)
  return result.Attributes
}

async function deleteExpense(id, userId = 'demo-user') {
  if (isDemoMode()) {
    const expenseIndex = demoExpenses.findIndex(item => item.userId === userId && item.id === id)
    if (expenseIndex !== -1) {
      demoExpenses.splice(expenseIndex, 1)
    }
    return { success: true }
  }

  const command = new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { userId, id }
  })
  await docClient.send(command)
  return { success: true }
}

exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2))

  const httpMethod = event.httpMethod || event.requestContext?.http?.method
  const path = event.path || event.rawPath || ''
  const pathParts = path.split('/').filter(Boolean)
  const userId = event.requestContext?.authorizer?.claims?.sub || 'demo-user'

  try {
    if (httpMethod === 'OPTIONS') {
      return formatResponse(200, { message: 'OK' })
    }

    if (httpMethod === 'GET' && pathParts.length === 1) {
      // GET /expenses
      const expenses = await getExpenses(userId)
      return formatResponse(200, expenses)
    }

    if (httpMethod === 'GET' && pathParts.length === 2) {
      // GET /expenses/:id
      const expense = await getExpense(pathParts[1], userId)
      if (!expense) {
        return formatResponse(404, { message: 'Expense not found' })
      }
      return formatResponse(200, expense)
    }

    if (httpMethod === 'POST' && pathParts.length === 1) {
      // POST /expenses
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body
      const errors = validateExpense(body)
      if (errors.length > 0) {
        return formatResponse(400, { message: 'Validation failed', errors })
      }
      const expense = await createExpense(body, userId)
      return formatResponse(201, expense)
    }

    if (httpMethod === 'PUT' && pathParts.length === 2) {
      // PUT /expenses/:id
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body
      const errors = validateExpense(body)
      if (errors.length > 0) {
        return formatResponse(400, { message: 'Validation failed', errors })
      }
      const expense = await updateExpense(pathParts[1], body, userId)
      if (!expense) {
        return formatResponse(404, { message: 'Expense not found' })
      }
      return formatResponse(200, expense)
    }

    if (httpMethod === 'DELETE' && pathParts.length === 2) {
      // DELETE /expenses/:id
      await deleteExpense(pathParts[1], userId)
      return formatResponse(200, { success: true })
    }

    return formatResponse(404, { message: 'Not found' })
  } catch (error) {
    console.error('Handler error:', error)
    return formatResponse(500, { message: 'Internal server error', error: error.message })
  }
}

// Local development server
if (require.main === module) {
  process.env.DEMO_MODE = process.env.DEMO_MODE || 'true'

  const express = require('express')
  const cors = require('cors')
  const app = express()
  app.use(cors())
  app.use(express.json())

  app.all(['/api/expenses', '/api/expenses/:id'], async (req, res) => {
    const event = {
      httpMethod: req.method,
      path: req.path.replace('/api', ''),
      body: req.body,
      requestContext: { authorizer: { claims: { sub: 'demo-user' } } }
    }
    const result = await exports.handler(event)
    res.status(result.statusCode).json(JSON.parse(result.body))
  })

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', demoMode: true })
  })

  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => {
    console.log(`Expenses API running on http://localhost:${PORT}`)
  })
}