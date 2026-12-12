export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EmploymentItem {
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
  summary?: string;
}

export interface TrainingItem {
  title: string;
  organization: string;
  cohort?: string;
  period: string;
  url?: string;
  urlLabel?: string;
  focus: string;
}

export interface ProjectItem {
  name: string;
  subtitle: string;
  role: string;
  company: string;
  tools: string[];
  outcome: string;
  status: string;
}

export const PROFILE = {
  name: 'Al-Mehedi Hasan Ansary',
  shortName: 'Al-Mehedi Ansary',
  headlineRole: 'Sr. Software Engineer (Flutter) & Cybersecurity Researcher',
  roboticsTrack: 'Robotics Engineer Certification (REC Batch-5) · DIP Foundation',
  tagline:
    'Building high-performance, local-first software, hardened systems, and autonomous robotics grounded in Intellimalism, empirical precision, and security.',
  about: [
    'I am a software engineer with over 4 years of Flutter application development experience spanning both the tech industry and teaching fields. I focus continuously on performance, user experience, stability, resource consumption, security, testability, developer experience, scalability, and Intellimalism.',
    'Throughout my career, I have mentored junior developers, led technical teams, and delivered resilient local-first mobile systems. Alongside software engineering, my background extends to web application security, penetration testing (CEH v10), hardware and networking, custom OS configuration, and active robotics engineering through the DIP Foundation REC program.',
  ],
  metrics: [
    { value: '4+ Years', label: 'Flutter Engineering & Team Leadership' },
    { value: '13 Years', label: 'IT, Hardware & InfoSec Foundation (2013–2026)' },
    { value: 'CEH v10', label: 'Web Security & Ethical Hacking Credential' },
    { value: 'REC Batch-5', label: 'DIP Foundation Robotics Certification' },
  ],
  skills: [
    {
      category: 'Core Development',
      items: ['Flutter / Dart', 'HTML / CSS / JavaScript', 'Linux / Bash', 'Git / GitHub'],
    },
    {
      category: 'Architecture & Patterns',
      items: ['Monorepo', 'Local / Offline-first', 'BLoC + Repository', 'MVVM & MVC'],
    },
    {
      category: 'State Management & Databases',
      items: ['Bloc & Riverpod', 'GetX & Provider', 'Hive & SQLite', 'PostgreSQL'],
    },
    {
      category: 'Backend & Real-Time Sync',
      items: ['Firebase', 'AppWrite', 'Socket.IO', 'PowerSync'],
    },
    {
      category: 'Security & Systems',
      items: ['Web App Security', 'Penetration Testing', 'Networking & Hardware', 'Custom OS Config'],
    },
    {
      category: 'Robotics & Embedded (REC)',
      items: ['Arduino & Microcontrollers', 'UAV / Drone Propulsion', 'Actuators & Kinematics', 'Sensor Integration'],
    },
  ] as SkillGroup[],
  employment: [
    {
      role: 'Sr. Flutter Developer (Team Lead)',
      company: 'Star Soft Ltd.',
      location: 'Dhaka, Bangladesh',
      period: '2024–Present',
      highlights: [
        'Lead mobile engineering architecture and mentoring for production business software.',
        'Core App Development: Pai2Pai (offline-first business management platform).',
      ],
    },
    {
      role: 'Flutter Apps Developer',
      company: 'HoneyBee IoT Ltd.',
      location: 'Dhaka, Bangladesh',
      period: '2022–2023',
      highlights: [
        'Engineered production IoT-adjacent mobile applications for operational workflows.',
        'Core App Development: Beezness (expense & attendance manager) and Nectar.',
      ],
    },
    {
      role: 'Apps Developer and InfoSec Officer',
      company: 'SellHub IT',
      location: 'Dhaka, Bangladesh',
      period: '2018–2021',
      highlights: [
        'Delivered web-to-mobile application migrations with hardened authentication flows.',
        'Conducted web application security assessments and vulnerability remediation.',
      ],
    },
    {
      role: 'Other IT Industries',
      company: 'Cross-Sector IT Roles',
      location: 'Malaysia and Bangladesh',
      period: '2013–2017',
      highlights: [
        'Built foundational technical expertise across hardware, networking, systems administration, and IT operations.',
      ],
    },
  ] as EmploymentItem[],
  trainings: [
    {
      title: 'Robotics Engineer Certification',
      organization: 'DIP Foundation',
      cohort: 'REC Batch-5',
      period: '2026–Present',
      url: 'https://dip-foundation.org',
      urlLabel: 'dip-foundation.org',
      focus: 'Arduino microcontrollers, home automation, soccer & obstacle-avoiding robots, mechanical arms, UAV/drone systems, and prototyping.',
    },
    {
      title: 'Flutter App Development',
      organization: 'ICT Division, Government of Bangladesh',
      period: '2021–2022',
      focus: 'Cross-platform mobile engineering, Dart architecture, state management, and production deployment.',
    },
    {
      title: 'Certified Ethical Hacker (CEH v10)',
      organization: 'BITM and LEADS Training & Consulting Ltd.',
      period: '2018',
      focus: 'Penetration testing methodology, web application security auditing, network defense, and exploit analysis.',
    },
  ] as TrainingItem[],
  projects: [
    {
      name: 'Pai2Pai',
      subtitle: 'Business Manager App',
      role: 'Sr. Flutter Developer (Team Lead)',
      company: 'Star Soft Ltd.',
      tools: ['Flutter', 'Dart', 'Local-first Architecture', 'SQLite / Sync'],
      outcome:
        'Architected and developed a comprehensive business management application emphasizing offline-first reliability, low resource consumption, and strict local data integrity.',
      status: 'Production · Team Lead',
    },
    {
      name: 'Beezness',
      subtitle: 'Expense & Attendance Manager App',
      role: 'Flutter Apps Developer',
      company: 'HoneyBee IoT Ltd.',
      tools: ['Flutter', 'Dart', 'BLoC State Management', 'REST / IoT Sync'],
      outcome:
        'Delivered a reliable expense management application with integrated employee attendance tracking and responsive cross-device workflows.',
      status: 'Production · Mobile Engineer',
    },
    {
      name: 'REC Robotics Workbench',
      subtitle: 'Engineering Calculators for DIP Foundation REC',
      role: 'Creator & Robotics Trainee',
      company: 'DIP Foundation REC Batch-5',
      tools: ['UAV Propulsion Math', '2-DOF Kinematics', 'Arduino PWM / HC-SR04', 'Circuit Analysis'],
      outcome:
        'Built a dedicated suite of interactive web instruments for drone motor RPM, LiPo flight time, mobile robot drive torque, robotic arm inverse kinematics, and electronics prototyping.',
      status: 'Active · Open Tools',
    },
  ] as ProjectItem[],
  contact: {
    availability: 'Open to robotics engineering collaborations, security research, and technical leadership conversations.',
    email: 'metaspook@gmail.com',
    phone: '+880-1303528844',
    phoneHref: 'tel:+8801303528844',
    location: 'Dhaka-1229, Bangladesh',
    website: 'https://metaspook.dev',
    websiteLabel: 'metaspook.dev',
    github: 'https://github.com/metaspook',
    githubLabel: 'github.com/metaspook',
  },
};
