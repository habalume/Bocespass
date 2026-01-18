
export interface PassOptionConfig {
  id: string;
  label: string;
  iconName: 'Baby' | 'Droplets' | 'HeartPulse' | 'Book' | 'Pills' | 'User' | 'MoreHorizontal' | 'MessageSquare';
  colorTheme: 'blue' | 'cyan' | 'rose' | 'emerald' | 'orange' | 'purple' | 'slate';
}

export interface HallwayPass {
  id: string;
  studentName: string;
  type: string;
  startTime: number;
  endTime?: number;
  status: 'active' | 'completed' | 'denied';
  aiMessage?: string;
}

export interface UserState {
  role: 'student' | 'teacher';
  name: string;
}
