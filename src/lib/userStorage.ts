// Shared in-memory storage for development (replace with AWS DynamoDB in production)
export const users: Record<string, any> = {};

// Helper functions for user management
export const userStorage = {
  // Create a new user
  createUser: (email: string, userData: any) => {
    users[email] = userData;
    return userData;
  },

  // Get user by email
  getUser: (email: string) => {
    return users[email] || null;
  },

  // Update user data
  updateUser: (email: string, updates: any) => {
    if (users[email]) {
      users[email] = { ...users[email], ...updates, updatedAt: new Date().toISOString() };
      return users[email];
    }
    return null;
  },

  // Delete user
  deleteUser: (email: string) => {
    if (users[email]) {
      delete users[email];
      return true;
    }
    return false;
  },

  // Get all users (for debugging)
  getAllUsers: () => {
    return Object.keys(users);
  }
};
