const { handler } = require('./app')

function request(httpMethod, path, body) {
  return handler({
    httpMethod,
    path,
    body: body === undefined ? undefined : JSON.stringify(body),
    requestContext: { authorizer: { claims: { sub: 'test-user' } } }
  })
}

describe('expenses demo API', () => {
  beforeEach(() => {
    process.env.DEMO_MODE = 'true'
  })

  test('supports create, read, update, and delete without AWS', async () => {
    const expenseInput = {
      merchant: 'Local Cafe',
      amount: 12.5,
      category: 'Food & Dining',
      date: '2026-11-29'
    }

    const createdResponse = await request('POST', '/expenses', expenseInput)
    const created = JSON.parse(createdResponse.body)
    expect(createdResponse.statusCode).toBe(201)
    expect(created.merchant).toBe('Local Cafe')

    const listResponse = await request('GET', '/expenses')
    expect(JSON.parse(listResponse.body)).toContainEqual(expect.objectContaining({ id: created.id }))

    const updatedResponse = await request('PUT', `/expenses/${created.id}`, {
      ...expenseInput,
      merchant: 'Updated Cafe',
      amount: 15
    })
    expect(updatedResponse.statusCode).toBe(200)
    expect(JSON.parse(updatedResponse.body)).toMatchObject({ merchant: 'Updated Cafe', amount: 15 })

    const deletedResponse = await request('DELETE', `/expenses/${created.id}`)
    expect(JSON.parse(deletedResponse.body)).toEqual({ success: true })

    const getResponse = await request('GET', `/expenses/${created.id}`)
    expect(getResponse.statusCode).toBe(404)

    const missingUpdateResponse = await request('PUT', '/expenses/missing', expenseInput)
    expect(missingUpdateResponse.statusCode).toBe(404)
    expect(JSON.parse(missingUpdateResponse.body).message).toBe('Expense not found')
  })

  test('returns validation errors for invalid expenses', async () => {
    const response = await request('POST', '/expenses', { merchant: '', amount: 0 })

    expect(response.statusCode).toBe(400)
    expect(JSON.parse(response.body).errors).toContain('Merchant name is required')
  })
})
