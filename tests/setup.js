process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

beforeAll(() => {
  // Setup test database connections
});

afterAll(() => {
  // Close connections
});

beforeEach(() => {
  // Clear mocks
  jest.clearAllMocks();
});