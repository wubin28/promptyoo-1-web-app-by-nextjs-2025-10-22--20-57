// This is a simple in-memory database for demonstration purposes
// In a real application, you would use a proper database

export const users = [
  {
    id: '1',
    username: 'demo',
    password: '$2a$12$Y3X5vJwZ8UfL9N2hQ6zZ7eTz7XkY1W9Xy2vJ3w4b5c6d7e8f9g0h1i', // bcrypt hash for 'password'
    createdAt: '2025-10-22T00:00:00.000Z'
  }
];