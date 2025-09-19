// Mock API service to simulate backend functionality
export interface Complaint {
  id: number;
  userId: number;
  name: string;
  location: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  description: string;
  photo: string | null;
  status: 'pending' | 'assigned' | 'completed';
  priority: 'high' | 'medium' | 'low';
  assignedWorker: number | null;
  createdAt: string;
}

export interface Worker {
  id: number;
  name: string;
  phone: string;
  priceSteel: number;
  pricePlastic: number;
  pricePaper: number;
}

export interface Report {
  id: number;
  complaintId: number;
  userId: number;
  description: string;
  status: 'pending' | 'reviewed';
  createdAt: string;
}

class MockApiService {
  private getStorageKey(key: string): string {
    return `waste_mgmt_${key}`;
  }

  private getStorageItem<T>(key: string, defaultValue: T): T {
    const item = localStorage.getItem(this.getStorageKey(key));
    return item ? JSON.parse(item) : defaultValue;
  }

  private setStorageItem<T>(key: string, value: T): void {
    localStorage.setItem(this.getStorageKey(key), JSON.stringify(value));
  }

  // Initialize mock data
  private initializeMockData(): void {
    // Initialize complaints if not exists
    if (!localStorage.getItem(this.getStorageKey('complaints'))) {
      const mockComplaints: Complaint[] = [
        {
          id: 1,
          userId: 1,
          name: 'John Doe',
          location: 'Downtown Park',
          description: 'Overflowing garbage bins near the playground',
          priority: 'high',
          photo: null,
          status: 'assigned',
          assignedWorker: 2,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      this.setStorageItem('complaints', mockComplaints);
    }

    // Initialize workers if not exists
    if (!localStorage.getItem(this.getStorageKey('workers'))) {
      const mockWorkers: Worker[] = [
        { id: 1, name: 'Ahmed Hassan', phone: '+1-555-0101', priceSteel: 12, pricePlastic: 8, pricePaper: 5 },
        { id: 2, name: 'Maria Santos', phone: '+1-555-0102', priceSteel: 10, pricePlastic: 7, pricePaper: 4 },
        { id: 3, name: 'David Kim', phone: '+1-555-0103', priceSteel: 11, pricePlastic: 9, pricePaper: 6 },
        { id: 4, name: 'Sarah Johnson', phone: '+1-555-0104', priceSteel: 13, pricePlastic: 8, pricePaper: 5 },
        { id: 5, name: 'Carlos Rodriguez', phone: '+1-555-0105', priceSteel: 9, pricePlastic: 6, pricePaper: 3 },
      ];
      this.setStorageItem('workers', mockWorkers);
    }

    // Initialize reports if not exists
    if (!localStorage.getItem(this.getStorageKey('reports'))) {
      this.setStorageItem('reports', []);
    }
  }

  constructor() {
    this.initializeMockData();
  }

  // Simulate API delay
  private async delay(ms: number = 500): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Complaint API methods
  async submitComplaint(data: {
    userId: number;
    name: string;
    location: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    } | null;
    description: string;
    priority?: 'high' | 'medium' | 'low';
    photo?: File;
  }): Promise<{ success: boolean; complaint?: Complaint }> {
    await this.delay();

    const complaints = this.getStorageItem<Complaint[]>('complaints', []);
    const newComplaint: Complaint = {
      id: complaints.length + 1,
      userId: data.userId,
      name: data.name,
      location: data.location,
      coordinates: data.coordinates,
      description: data.description,
      priority: data.priority || 'medium',
      photo: data.photo ? `photo_${Date.now()}.jpg` : null,
      status: 'pending',
      assignedWorker: null,
      createdAt: new Date().toISOString(),
    };

    complaints.push(newComplaint);
    this.setStorageItem('complaints', complaints);

    return { success: true, complaint: newComplaint };
  }

  async getComplaints(userId?: number): Promise<{ success: boolean; complaints: Complaint[] }> {
    await this.delay(300);

    const complaints = this.getStorageItem<Complaint[]>('complaints', []);
    const filteredComplaints = userId 
      ? complaints.filter(c => c.userId === userId)
      : complaints;

    return { success: true, complaints: filteredComplaints };
  }

  // Worker API methods
  async getWorkers(): Promise<{ success: boolean; workers: Worker[] }> {
    await this.delay(300);

    const workers = this.getStorageItem<Worker[]>('workers', []);
    return { success: true, workers };
  }

  // Report API methods
  async submitReport(data: {
    complaintId: number;
    userId: number;
    description: string;
  }): Promise<{ success: boolean; report?: Report }> {
    await this.delay();

    const reports = this.getStorageItem<Report[]>('reports', []);
    const newReport: Report = {
      id: reports.length + 1,
      complaintId: data.complaintId,
      userId: data.userId,
      description: data.description,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    reports.push(newReport);
    this.setStorageItem('reports', reports);

    return { success: true, report: newReport };
  }

  // Credits API methods
  async redeemCredits(userId: number): Promise<{ 
    success: boolean; 
    redeemCode?: string; 
    remainingCredits?: number;
    message?: string;
  }> {
    await this.delay();

    // Generate random redeem code
    const redeemCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Store redeem code
    const redeemCodes = this.getStorageItem<string[]>('redeem_codes', []);
    redeemCodes.push(redeemCode);
    this.setStorageItem('redeem_codes', redeemCodes);

    // Calculate remaining credits (assuming 100 credits were redeemed)
    const remainingCredits = Math.max(0, 120 - 100); // Mock remaining credits

    return { 
      success: true, 
      redeemCode, 
      remainingCredits 
    };
  }

  // Utility method to add credits (for admin functionality)
  async addCredits(userId: number, credits: number): Promise<{ success: boolean }> {
    await this.delay();
    // This would update user credits in a real app
    return { success: true };
  }
}

export const mockApi = new MockApiService();