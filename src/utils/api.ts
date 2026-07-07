interface UserData {
  userId: string;
  teams: Team[];
  customWeights: {
    weeklyRhythm: number;
    decisionMaking: number;
    handoffQuality: number;
    adaptability: number;
  };
  lastUpdated: string;
}

interface Team {
  id: string;
  name: string;
  lastAudit?: string;
  lastEdit?: string;
  data: any; // AuditFormData
  history?: Array<{ quarter: number; year: number; date: string; data: any }>;
  userId?: string;
}

class ApiService {
  private baseUrl: string;

  constructor() {
    // Use current domain for API calls
    this.baseUrl = window.location.origin;
  }

  async getUserData(userId: string): Promise<UserData> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user-data?userId=${encodeURIComponent(userId)}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch user data: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  }

  async saveUserData(userData: UserData): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to save user data: ${response.statusText}`);
      }
      
      const result = await response.json();
      if (!result.success) {
        throw new Error('Save operation failed');
      }
    } catch (error) {
      console.error('Error saving user data:', error);
      throw error;
    }
  }

  async deleteUserData(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/user-data?userId=${encodeURIComponent(userId)}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete user data: ${response.statusText}`);
      }
      
      const result = await response.json();
      if (!result.success) {
        throw new Error('Delete operation failed');
      }
    } catch (error) {
      console.error('Error deleting user data:', error);
      throw error;
    }
  }

  // Debounced save to avoid too many API calls
  private saveTimeout: NodeJS.Timeout | null = null;
  
  debouncedSave(userData: UserData, delay: number = 1000): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.saveTimeout) {
        clearTimeout(this.saveTimeout);
      }
      
      this.saveTimeout = setTimeout(async () => {
        try {
          await this.saveUserData(userData);
          resolve();
        } catch (error) {
          reject(error);
        }
      }, delay);
    });
  }
}

export const apiService = new ApiService();
export type { UserData, Team };
