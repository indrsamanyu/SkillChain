/**
 * seed.js — Run once to populate SkillChain DB with sample jobs
 * Usage (from backend/):  node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./src/models/User');
const Job  = require('./src/models/Job');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillchain';

/* ── Sample Jobs ─────────────────────────────────────── */
const SAMPLE_JOBS = [
  {
    title: 'Frontend Developer – React & Tailwind',
    description: 'Build responsive UI components for our SaaS dashboard. You will work closely with our design team to implement pixel-perfect screens using React 18 and Tailwind CSS.',
    category: 'Web Development',
    requiredSkills: [
      { skillName: 'React', proficiencyLevel: 'advanced' },
      { skillName: 'Tailwind CSS', proficiencyLevel: 'intermediate' },
      { skillName: 'TypeScript', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 300, max: 500, currency: 'USD', type: 'fixed' },
    duration: '1 month',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Full-Stack Node.js + React Developer',
    description: 'We need a full-stack developer to build REST APIs with Node/Express and integrate them with a React frontend. PostgreSQL experience is a plus.',
    category: 'Web Development',
    requiredSkills: [
      { skillName: 'Node.js', proficiencyLevel: 'advanced' },
      { skillName: 'React', proficiencyLevel: 'advanced' },
      { skillName: 'PostgreSQL', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 1200, max: 2000, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Flutter Mobile App Developer',
    description: 'Develop a cross-platform mobile application for iOS and Android using Flutter. The app involves real-time chat, maps integration, and Firebase backend.',
    category: 'Mobile Development',
    requiredSkills: [
      { skillName: 'Flutter', proficiencyLevel: 'advanced' },
      { skillName: 'Dart', proficiencyLevel: 'advanced' },
      { skillName: 'Firebase', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 800, max: 1500, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Data Scientist – Predictive Analytics',
    description: 'Analyse large e-commerce datasets and build predictive models for customer churn and product recommendation. Python, Pandas and scikit-learn required.',
    category: 'Data Science',
    requiredSkills: [
      { skillName: 'Python', proficiencyLevel: 'expert' },
      { skillName: 'Pandas', proficiencyLevel: 'advanced' },
      { skillName: 'scikit-learn', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 50, max: 90, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Machine Learning Engineer – NLP',
    description: 'Fine-tune large language models (LLaMA / GPT) for domain-specific text classification. You will design the training pipeline and evaluation metrics.',
    category: 'AI/ML',
    requiredSkills: [
      { skillName: 'PyTorch', proficiencyLevel: 'expert' },
      { skillName: 'Hugging Face Transformers', proficiencyLevel: 'advanced' },
      { skillName: 'NLP', proficiencyLevel: 'expert' },
    ],
    budget: { min: 2000, max: 4000, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'AWS Cloud Architect',
    description: 'Design and implement a scalable cloud infrastructure on AWS for a fintech startup. Must have hands-on experience with ECS, RDS, CloudFront, and Terraform.',
    category: 'Cloud Architecture',
    requiredSkills: [
      { skillName: 'AWS', proficiencyLevel: 'expert' },
      { skillName: 'Terraform', proficiencyLevel: 'advanced' },
      { skillName: 'Docker', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 80, max: 130, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'DevOps Engineer – CI/CD Pipeline',
    description: 'Set up GitHub Actions-based CI/CD pipelines, containerise microservices with Docker, and deploy on Kubernetes (EKS). Monitoring with Prometheus & Grafana.',
    category: 'DevOps',
    requiredSkills: [
      { skillName: 'Kubernetes', proficiencyLevel: 'advanced' },
      { skillName: 'Docker', proficiencyLevel: 'advanced' },
      { skillName: 'GitHub Actions', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 600, max: 1000, currency: 'USD', type: 'fixed' },
    duration: '1 month',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'UI/UX Designer – Mobile App Redesign',
    description: 'Redesign an existing fintech mobile app to improve user experience. Deliverables include user research report, wireframes, and a complete Figma prototype.',
    category: 'UI/UX Design',
    requiredSkills: [
      { skillName: 'Figma', proficiencyLevel: 'expert' },
      { skillName: 'User Research', proficiencyLevel: 'advanced' },
      { skillName: 'Prototyping', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 400, max: 700, currency: 'USD', type: 'fixed' },
    duration: '1 month',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'SEO & Digital Marketing Specialist',
    description: 'Grow organic traffic for a B2B SaaS product through technical SEO, content strategy, and Google Ads management. Monthly reporting expected.',
    category: 'Digital Marketing',
    requiredSkills: [
      { skillName: 'SEO', proficiencyLevel: 'advanced' },
      { skillName: 'Google Ads', proficiencyLevel: 'intermediate' },
      { skillName: 'Content Strategy', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 30, max: 55, currency: 'USD', type: 'hourly' },
    duration: 'Ongoing',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Technical Content Writer – Web3 & Blockchain',
    description: 'Write in-depth technical articles, tutorials, and documentation for a blockchain developer platform. Topics include Solidity, DeFi protocols, and smart contracts.',
    category: 'Writing',
    requiredSkills: [
      { skillName: 'Technical Writing', proficiencyLevel: 'expert' },
      { skillName: 'Blockchain', proficiencyLevel: 'intermediate' },
      { skillName: 'Solidity', proficiencyLevel: 'beginner' },
    ],
    budget: { min: 150, max: 300, currency: 'USD', type: 'fixed' },
    duration: 'Ongoing',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Startup Growth Consultant',
    description: 'Provide strategic consulting for a seed-stage startup in the EdTech space. Scope includes go-to-market strategy, fundraising prep, and OKR framework setup.',
    category: 'Consulting',
    requiredSkills: [
      { skillName: 'Growth Strategy', proficiencyLevel: 'expert' },
      { skillName: 'Fundraising', proficiencyLevel: 'advanced' },
      { skillName: 'OKRs', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 100, max: 180, currency: 'USD', type: 'hourly' },
    duration: '3 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Solidity Smart Contract Developer',
    description: 'Develop and audit ERC-20 and ERC-721 smart contracts for an NFT marketplace. Experience with Hardhat, OpenZeppelin, and gas optimisation required.',
    category: 'Other',
    requiredSkills: [
      { skillName: 'Solidity', proficiencyLevel: 'expert' },
      { skillName: 'Hardhat', proficiencyLevel: 'advanced' },
      { skillName: 'OpenZeppelin', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 1500, max: 3000, currency: 'USD', type: 'fixed' },
    duration: '1 month',
    experienceLevel: 'Expert',
  },
  {
    title: 'Vue.js Frontend Developer',
    description: 'Build a responsive e-commerce website using Vue 3, Vuex for state management, and integrate with REST APIs. Experience with Nuxt.js is a plus.',
    category: 'Web Development',
    requiredSkills: [
      { skillName: 'Vue.js', proficiencyLevel: 'advanced' },
      { skillName: 'JavaScript', proficiencyLevel: 'advanced' },
      { skillName: 'Vuex', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 400, max: 700, currency: 'USD', type: 'fixed' },
    duration: '1-2 weeks',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Python Backend Developer – Django',
    description: 'Develop REST APIs using Django and Django REST Framework. Implement authentication, database models, and integrate with third-party services.',
    category: 'Web Development',
    requiredSkills: [
      { skillName: 'Python', proficiencyLevel: 'advanced' },
      { skillName: 'Django', proficiencyLevel: 'advanced' },
      { skillName: 'PostgreSQL', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 600, max: 1000, currency: 'USD', type: 'fixed' },
    duration: '1-2 weeks',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'React Native Mobile Developer',
    description: 'Build a social media app for iOS and Android using React Native. Features include user profiles, posts, comments, and push notifications.',
    category: 'Mobile Development',
    requiredSkills: [
      { skillName: 'React Native', proficiencyLevel: 'advanced' },
      { skillName: 'JavaScript', proficiencyLevel: 'advanced' },
      { skillName: 'Firebase', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 900, max: 1600, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'iOS App Developer – Swift',
    description: 'Develop a fitness tracking iOS app with health data integration, workout plans, and social features. Must have experience with Core Data and HealthKit.',
    category: 'Mobile Development',
    requiredSkills: [
      { skillName: 'Swift', proficiencyLevel: 'expert' },
      { skillName: 'iOS Development', proficiencyLevel: 'advanced' },
      { skillName: 'Core Data', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 1000, max: 1800, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Data Analyst – Tableau & SQL',
    description: 'Analyze sales data and create interactive dashboards using Tableau. Write complex SQL queries and provide insights for business decisions.',
    category: 'Data Science',
    requiredSkills: [
      { skillName: 'SQL', proficiencyLevel: 'advanced' },
      { skillName: 'Tableau', proficiencyLevel: 'advanced' },
      { skillName: 'Excel', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 40, max: 70, currency: 'USD', type: 'hourly' },
    duration: '3 months',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Computer Vision Engineer',
    description: 'Develop computer vision models for object detection and image classification using OpenCV and TensorFlow. Deploy models to production.',
    category: 'AI/ML',
    requiredSkills: [
      { skillName: 'Python', proficiencyLevel: 'expert' },
      { skillName: 'OpenCV', proficiencyLevel: 'advanced' },
      { skillName: 'TensorFlow', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 70, max: 120, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Azure Cloud Solutions Architect',
    description: 'Design and implement cloud solutions on Microsoft Azure. Experience with Azure Functions, Logic Apps, and Azure DevOps required.',
    category: 'Cloud Architecture',
    requiredSkills: [
      { skillName: 'Azure', proficiencyLevel: 'expert' },
      { skillName: 'Azure DevOps', proficiencyLevel: 'advanced' },
      { skillName: 'PowerShell', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 90, max: 150, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Site Reliability Engineer – Kubernetes',
    description: 'Maintain and improve the reliability of our Kubernetes-based infrastructure. Implement monitoring, alerting, and automated scaling solutions.',
    category: 'DevOps',
    requiredSkills: [
      { skillName: 'Kubernetes', proficiencyLevel: 'expert' },
      { skillName: 'Prometheus', proficiencyLevel: 'advanced' },
      { skillName: 'Helm', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 80, max: 130, currency: 'USD', type: 'hourly' },
    duration: 'Ongoing',
    experienceLevel: 'Expert',
  },
  {
    title: 'Product Designer – SaaS Platform',
    description: 'Design user interfaces and experiences for a B2B SaaS platform. Create wireframes, prototypes, and design systems using Figma and Adobe Creative Suite.',
    category: 'UI/UX Design',
    requiredSkills: [
      { skillName: 'Figma', proficiencyLevel: 'expert' },
      { skillName: 'Adobe XD', proficiencyLevel: 'advanced' },
      { skillName: 'Design Systems', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 500, max: 900, currency: 'USD', type: 'fixed' },
    duration: '1-2 weeks',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Social Media Marketing Manager',
    description: 'Manage social media presence across platforms, create content calendars, run paid campaigns, and analyze performance metrics for a growing e-commerce brand.',
    category: 'Digital Marketing',
    requiredSkills: [
      { skillName: 'Social Media Marketing', proficiencyLevel: 'expert' },
      { skillName: 'Content Creation', proficiencyLevel: 'advanced' },
      { skillName: 'Analytics', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 35, max: 60, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'API Technical Writer',
    description: 'Create comprehensive API documentation, developer guides, and tutorials for a fintech API platform. Experience with OpenAPI/Swagger preferred.',
    category: 'Writing',
    requiredSkills: [
      { skillName: 'Technical Writing', proficiencyLevel: 'expert' },
      { skillName: 'API Documentation', proficiencyLevel: 'advanced' },
      { skillName: 'Markdown', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 200, max: 400, currency: 'USD', type: 'fixed' },
    duration: 'Less than 1 week',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Agile Project Manager',
    description: 'Lead cross-functional teams using Agile methodologies. Manage product backlogs, sprint planning, stakeholder communication, and delivery timelines.',
    category: 'Consulting',
    requiredSkills: [
      { skillName: 'Agile', proficiencyLevel: 'expert' },
      { skillName: 'Scrum', proficiencyLevel: 'advanced' },
      { skillName: 'Jira', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 60, max: 100, currency: 'USD', type: 'hourly' },
    duration: '6 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Blockchain Integration Specialist',
    description: 'Integrate blockchain functionality into existing web applications. Experience with Web3.js, MetaMask, and smart contract interactions required.',
    category: 'Other',
    requiredSkills: [
      { skillName: 'Web3.js', proficiencyLevel: 'advanced' },
      { skillName: 'Ethereum', proficiencyLevel: 'intermediate' },
      { skillName: 'JavaScript', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 800, max: 1400, currency: 'USD', type: 'fixed' },
    duration: '1-2 weeks',
    experienceLevel: 'Intermediate',
  },
  {
    title: 'Angular Frontend Developer',
    description: 'Build enterprise-level web applications using Angular 14+, RxJS, and NgRx for state management. Experience with unit testing and CI/CD pipelines.',
    category: 'Web Development',
    requiredSkills: [
      { skillName: 'Angular', proficiencyLevel: 'expert' },
      { skillName: 'TypeScript', proficiencyLevel: 'advanced' },
      { skillName: 'RxJS', proficiencyLevel: 'intermediate' },
    ],
    budget: { min: 500, max: 900, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Expert',
  },
  {
    title: 'Game Developer – Unity 3D',
    description: 'Develop a mobile game using Unity 3D with C#. Implement game mechanics, UI systems, and integrate with backend services for leaderboards and achievements.',
    category: 'Other',
    requiredSkills: [
      { skillName: 'Unity', proficiencyLevel: 'expert' },
      { skillName: 'C#', proficiencyLevel: 'advanced' },
      { skillName: 'Game Development', proficiencyLevel: 'advanced' },
    ],
    budget: { min: 700, max: 1200, currency: 'USD', type: 'fixed' },
    duration: '3 months',
    experienceLevel: 'Intermediate',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    /* 1. Clear existing jobs */
    await Job.deleteMany({});
    console.log('🗑  Cleared existing jobs');

    /* 2. Find or create a seed employer */
    let employer = await User.findOne({ email: 'seed@skillchain.io' });
    if (!employer) {
      const hash = await bcrypt.hash('Seed@1234', 10);
      employer = await User.create({
        firstName: 'SkillChain',
        lastName: 'Seed',
        email: 'seed@skillchain.io',
        password: hash,
        role: 'employer',
      });
      console.log('👤 Created seed employer user');
    } else {
      console.log('👤 Using existing seed employer');
    }

    /* 3. Insert jobs */
    const jobs = SAMPLE_JOBS.map((j) => ({ ...j, employer: employer._id }));
    await Job.insertMany(jobs);
    console.log(`🎉 Inserted ${jobs.length} sample jobs successfully!`);

    await mongoose.disconnect();
    console.log('👋 Disconnected. Done!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
