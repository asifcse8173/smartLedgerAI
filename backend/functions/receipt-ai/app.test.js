const { handler } = require('./app')

describe('receipt extraction demo API', () => {
  beforeEach(() => {
    process.env.DEMO_MODE = 'true'
  })

  test('returns mock extraction data without AWS credentials', async () => {
    const response = await handler({
      httpMethod: 'POST',
      body: JSON.stringify({
        image: Buffer.from('receipt image').toString('base64'),
        fileName: 'starbucks-receipt.jpg',
        mimeType: 'image/jpeg'
      })
    })

    expect(response.statusCode).toBe(200)
    expect(JSON.parse(response.body)).toMatchObject({
      merchant: 'Starbucks',
      amount: 5.5,
      category: 'Food & Dining',
      fileName: 'starbucks-receipt.jpg'
    })
  })

  test('rejects requests without an image', async () => {
    const response = await handler({ httpMethod: 'POST', body: JSON.stringify({}) })

    expect(response.statusCode).toBe(400)
    expect(JSON.parse(response.body).message).toBe('No image file provided')
  })
})
