'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { BriefcaseIcon, MapPinIcon, CalendarIcon, CurrencyDollarIcon, FunnelIcon, MagnifyingGlassIcon, HeartIcon, BuildingOfficeIcon, AcademicCapIcon, StarIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid'
import { useApplicationsStore } from '@/lib/store'

const allInternships = [
  {
    id: 1,
    title: 'Cybersecurity Analyst',
    company: 'Infosys',
    location: 'Indore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on networking and cybersecurity projects with cutting-edge technology.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Python'],
    posted: '2 days ago',
    domain: 'Networking',
    minQualification: 'M.Sc IT',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.infosys.com',
    email: 'hr@infosys.com'
  },
  {
    id: 2,
    title: 'Software Developer',
    company: 'TCS',
    location: 'Lucknow',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Join our machine learning team to develop innovative software solutions.',
    requirements: ['Python', 'SQL', 'Java'],
    posted: '1 week ago',
    domain: 'Machine Learning',
    minQualification: 'M.Tech',
    minCGPA: 6.5,
    companyType: 'Private',
    website: 'https://www.tcs.com',
    email: 'hr@tcs.com'
  },
  {
    id: 3,
    title: 'Software Developer',
    company: 'Wipro',
    location: 'Delhi',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 30,000',
    description: 'Work on embedded systems and software development projects.',
    requirements: ['Python', 'SQL', 'Java'],
    posted: '3 days ago',
    domain: 'Embedded Systems',
    minQualification: 'MCA',
    minCGPA: 7.4,
    companyType: 'Private',
    website: 'https://www.wipro.com',
    email: 'hr@wipro.com'
  },
  {
    id: 4,
    title: 'Frontend Developer',
    company: 'HCL',
    location: 'Trivandrum',
    type: 'Remote',
    duration: '4 months',
    stipend: 'INR 40,000',
    description: 'Develop cutting-edge frontend solutions using modern technologies.',
    requirements: ['Python', 'SQL', 'Java'],
    posted: '5 days ago',
    domain: 'Data Science',
    minQualification: 'B.Sc IT',
    minCGPA: 7.9,
    companyType: 'Private',
    website: 'https://www.hcl.com',
    email: 'hr@hcl.com'
  },
  {
    id: 5,
    title: 'Full Stack Developer',
    company: 'Tech Mahindra',
    location: 'Chennai',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on machine learning projects and full stack development.',
    requirements: ['R', 'Python', 'Tableau'],
    posted: '1 week ago',
    domain: 'Machine Learning',
    minQualification: 'M.Tech',
    minCGPA: 6.5,
    companyType: 'Private',
    website: 'https://www.techmahindra.com',
    email: 'hr@techmahindra.com'
  },
  {
    id: 6,
    title: 'Full Stack Developer',
    company: 'Accenture',
    location: 'Noida',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 30,000',
    description: 'Join our machine learning team for innovative development projects.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Python'],
    posted: '4 days ago',
    domain: 'Machine Learning',
    minQualification: 'M.Sc IT',
    minCGPA: 8.2,
    companyType: 'Private',
    website: 'https://www.accenture.com',
    email: 'hr@accenture.com'
  },
  {
    id: 7,
    title: 'Database Administrator',
    company: 'Capgemini',
    location: 'Trivandrum',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on software development and database administration projects.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Python'],
    posted: '2 days ago',
    domain: 'Software Development',
    minQualification: 'B.Tech',
    minCGPA: 7.6,
    companyType: 'Private',
    website: 'https://www.capgemini.com',
    email: 'hr@capgemini.com'
  },
  {
    id: 8,
    title: 'Database Administrator',
    company: 'Cognizant',
    location: 'Delhi',
    type: 'Hybrid',
    duration: '4 months',
    stipend: 'INR 25,000',
    description: 'Develop web applications and manage database systems.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '6 days ago',
    domain: 'Web Development',
    minQualification: 'MCA',
    minCGPA: 6.5,
    companyType: 'Private',
    website: 'https://www.cognizant.com',
    email: 'hr@cognizant.com'
  },
  {
    id: 9,
    title: 'Cybersecurity Analyst',
    company: 'Mindtree',
    location: 'Chennai',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 25,000',
    description: 'Focus on web development and cybersecurity analysis.',
    requirements: ['Python', 'SQL', 'Java'],
    posted: '3 days ago',
    domain: 'Web Development',
    minQualification: 'B.Tech',
    minCGPA: 8.3,
    companyType: 'Private',
    website: 'https://www.mindtree.com',
    email: 'hr@mindtree.com'
  },
  {
    id: 10,
    title: 'Cybersecurity Analyst',
    company: 'L&T Infotech',
    location: 'Delhi',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on software development and cybersecurity projects.',
    requirements: ['R', 'Python', 'Tableau'],
    posted: '1 week ago',
    domain: 'Software Development',
    minQualification: 'M.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.l&tinfotech.com',
    email: 'hr@l&tinfotech.com'
  },
  {
    id: 11,
    title: 'Database Administrator',
    company: 'IBM India',
    location: 'Chennai',
    type: 'Remote',
    duration: '4 months',
    stipend: 'INR 20,000',
    description: 'Work on embedded systems and database administration.',
    requirements: ['Linux', 'Shell Scripting', 'Networking'],
    posted: '5 days ago',
    domain: 'Embedded Systems',
    minQualification: 'B.Tech',
    minCGPA: 7.0,
    companyType: 'Private',
    website: 'https://www.ibmindia.com',
    email: 'hr@ibmindia.com'
  },
  {
    id: 12,
    title: 'Cloud Engineer',
    company: 'Oracle India',
    location: 'Indore',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 20,000',
    description: 'Develop mobile applications and work on cloud engineering.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '4 days ago',
    domain: 'Mobile App Development',
    minQualification: 'MCA',
    minCGPA: 6.2,
    companyType: 'Private',
    website: 'https://www.oracleindia.com',
    email: 'hr@oracleindia.com'
  },
  {
    id: 13,
    title: 'Software Developer',
    company: 'Google India',
    location: 'Chennai',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 30,000',
    description: 'Join our data science team for innovative software development.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '2 days ago',
    domain: 'Data Science',
    minQualification: 'MCA',
    minCGPA: 7.1,
    companyType: 'Private',
    website: 'https://www.googleindia.com',
    email: 'hr@googleindia.com'
  },
  {
    id: 14,
    title: 'Cybersecurity Analyst',
    company: 'Microsoft India',
    location: 'Indore',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 25,000',
    description: 'Work on cybersecurity projects with advanced technologies.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Python'],
    posted: '6 days ago',
    domain: 'Cybersecurity',
    minQualification: 'MCA',
    minCGPA: 6.3,
    companyType: 'Private',
    website: 'https://www.microsoftindia.com',
    email: 'hr@microsoftindia.com'
  },
  {
    id: 15,
    title: 'Full Stack Developer',
    company: 'Amazon India',
    location: 'Kolkata',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Work on machine learning and full stack development projects.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '3 days ago',
    domain: 'Machine Learning',
    minQualification: 'B.Tech',
    minCGPA: 7.7,
    companyType: 'Private',
    website: 'https://www.amazonindia.com',
    email: 'hr@amazonindia.com'
  },
  {
    id: 51,
    title: 'Database Administrator',
    company: 'ISRO',
    location: 'Mumbai',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 25,000',
    description: 'Work on machine learning projects in space technology.',
    requirements: ['R', 'Python', 'Tableau'],
    posted: '1 week ago',
    domain: 'Machine Learning',
    minQualification: 'B.Tech',
    minCGPA: 7.4,
    companyType: 'Government',
    website: 'https://www.isro.gov.in',
    email: 'hr@isro.gov.in'
  },
  {
    id: 52,
    title: 'Full Stack Developer',
    company: 'DRDO',
    location: 'Gurgaon',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 30,000',
    description: 'Work on cybersecurity and defense technology projects.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '4 days ago',
    domain: 'Cybersecurity',
    minQualification: 'MCA',
    minCGPA: 6.1,
    companyType: 'Government',
    website: 'https://www.drdo.gov.in',
    email: 'hr@drdo.gov.in'
  },
  {
    id: 53,
    title: 'Frontend Developer',
    company: 'NIC',
    location: 'Delhi',
    type: 'Hybrid',
    duration: '4 months',
    stipend: 'INR 30,000',
    description: 'Develop government applications and cybersecurity solutions.',
    requirements: ['R', 'Python', 'Tableau'],
    posted: '5 days ago',
    domain: 'Cybersecurity',
    minQualification: 'M.Sc IT',
    minCGPA: 7.4,
    companyType: 'Government',
    website: 'https://www.nic.gov.in',
    email: 'hr@nic.gov.in'
  },
  {
    id: 54,
    title: 'Software Developer',
    company: 'Bharat Electronics Limited',
    location: 'Hyderabad',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on networking and electronics projects.',
    requirements: ['Python', 'SQL', 'Java'],
    posted: '2 days ago',
    domain: 'Networking',
    minQualification: 'MCA',
    minCGPA: 8.4,
    companyType: 'Government',
    website: 'https://www.bharatelectronicslimited.gov.in',
    email: 'hr@bharatelectronicslimited.gov.in'
  },
  {
    id: 55,
    title: 'Database Administrator',
    company: 'BSNL',
    location: 'Ahmedabad',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 30,000',
    description: 'Work on web development and telecommunications projects.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React'],
    posted: '6 days ago',
    domain: 'Web Development',
    minQualification: 'MCA',
    minCGPA: 8.4,
    companyType: 'Government',
    website: 'https://www.bsnl.gov.in',
    email: 'hr@bsnl.gov.in'
  },
  {
    id: 16,
    title: 'Frontend Developer',
    company: 'Zoho',
    location: 'Chennai',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Develop mobile applications with modern frontend technologies.',
    requirements: ['C++', 'Embedded C', 'IoT'],
    posted: '4 days ago',
    domain: 'Mobile App Development',
    minQualification: 'M.Tech',
    minCGPA: 7.6,
    companyType: 'Private',
    website: 'https://www.zoho.com',
    email: 'hr@zoho.com'
  },
  {
    id: 17,
    title: 'Full Stack Developer',
    company: 'Adobe India',
    location: 'Trivandrum',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on networking and full stack development projects.',
    requirements: ['R', 'Python', 'Tableau'],
    posted: '2 days ago',
    domain: 'Networking',
    minQualification: 'B.Sc IT',
    minCGPA: 8.4,
    companyType: 'Private',
    website: 'https://www.adobeindia.com',
    email: 'hr@adobeindia.com'
  },
  {
    id: 18,
    title: 'Cybersecurity Analyst',
    company: 'SAP Labs',
    location: 'Mumbai',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 25,000',
    description: 'Work on mobile app development and cybersecurity.',
    requirements: ['AWS', 'Docker', 'Kubernetes', 'Python'],
    posted: '5 days ago',
    domain: 'Mobile App Development',
    minQualification: 'B.Sc IT',
    minCGPA: 7.1,
    companyType: 'Private',
    website: 'https://www.saplabs.com',
    email: 'hr@saplabs.com'
  },
  {
    id: 19,
    title: 'Full Stack Developer',
    company: 'Dell Technologies',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Work on cybersecurity and system administration.',
    requirements: ['TensorFlow', 'PyTorch', 'Scikit-learn'],
    posted: '3 days ago',
    domain: 'Cybersecurity',
    minQualification: 'B.Tech',
    minCGPA: 7.2,
    companyType: 'Private',
    website: 'https://www.delltechnologies.com',
    email: 'hr@delltechnologies.com'
  },
  {
    id: 20,
    title: 'Database Administrator',
    company: 'HP India',
    location: 'Hyderabad',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Work on networking and database administration.',
    requirements: ['Linux', 'Shell Scripting', 'Networking'],
    posted: '1 week ago',
    domain: 'Networking',
    minQualification: 'M.Sc IT',
    minCGPA: 7.7,
    companyType: 'Private',
    website: 'https://www.hpindia.com',
    email: 'hr@hpindia.com'
  },
  {
    id: 21,
    title: 'Software Engineer',
    company: 'Flipkart',
    location: 'Bangalore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on e-commerce platform development.',
    requirements: ['Java', 'Spring Boot', 'MySQL', 'Redis'],
    posted: '2 days ago',
    domain: 'E-commerce',
    minQualification: 'B.Tech',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.flipkart.com',
    email: 'careers@flipkart.com'
  },
  {
    id: 22,
    title: 'Data Scientist',
    company: 'Paytm',
    location: 'Noida',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 35,000',
    description: 'Work on fintech data analytics and ML models.',
    requirements: ['Python', 'Machine Learning', 'SQL', 'Pandas'],
    posted: '3 days ago',
    domain: 'Fintech',
    minQualification: 'M.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.paytm.com',
    email: 'hr@paytm.com'
  },
  {
    id: 23,
    title: 'DevOps Engineer',
    company: 'Ola',
    location: 'Bangalore',
    type: 'Remote',
    duration: '6 months',
    stipend: 'INR 32,000',
    description: 'Work on transportation technology and DevOps.',
    requirements: ['Docker', 'Kubernetes', 'AWS', 'Jenkins'],
    posted: '1 day ago',
    domain: 'Transportation Tech',
    minQualification: 'B.Tech',
    minCGPA: 7.8,
    companyType: 'Private',
    website: 'https://www.olacabs.com',
    email: 'careers@olacabs.com'
  },
  {
    id: 24,
    title: 'Frontend Developer',
    company: 'Swiggy',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '4 months',
    stipend: 'INR 30,000',
    description: 'Work on food delivery platform UI/UX.',
    requirements: ['React', 'JavaScript', 'CSS', 'Redux'],
    posted: '4 days ago',
    domain: 'Food Tech',
    minQualification: 'B.Tech',
    minCGPA: 7.2,
    companyType: 'Private',
    website: 'https://www.swiggy.com',
    email: 'careers@swiggy.com'
  },
  {
    id: 25,
    title: 'Mobile App Developer',
    company: 'Zomato',
    location: 'Gurgaon',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 28,000',
    description: 'Develop mobile applications for food delivery.',
    requirements: ['React Native', 'Flutter', 'iOS', 'Android'],
    posted: '5 days ago',
    domain: 'Food Tech',
    minQualification: 'B.Tech',
    minCGPA: 7.0,
    companyType: 'Private',
    website: 'https://www.zomato.com',
    email: 'careers@zomato.com'
  },
  {
    id: 26,
    title: 'Software Engineer',
    company: 'Byju\'s',
    location: 'Bangalore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 30,000',
    description: 'Work on educational technology platforms.',
    requirements: ['React', 'Node.js', 'MongoDB', 'Express'],
    posted: '3 days ago',
    domain: 'EdTech',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.byjus.com',
    email: 'careers@byjus.com'
  },
  {
    id: 27,
    title: 'Data Analyst',
    company: 'Unacademy',
    location: 'Bangalore',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 28,000',
    description: 'Analyze educational data and learning patterns.',
    requirements: ['Python', 'SQL', 'Tableau', 'Excel'],
    posted: '2 days ago',
    domain: 'EdTech',
    minQualification: 'M.Sc IT',
    minCGPA: 7.2,
    companyType: 'Private',
    website: 'https://www.unacademy.com',
    email: 'careers@unacademy.com'
  },
  {
    id: 28,
    title: 'Backend Developer',
    company: 'PhonePe',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 38,000',
    description: 'Work on fintech payment systems.',
    requirements: ['Java', 'Spring Boot', 'Microservices', 'Kafka'],
    posted: '1 day ago',
    domain: 'Fintech',
    minQualification: 'B.Tech',
    minCGPA: 8.2,
    companyType: 'Private',
    website: 'https://www.phonepe.com',
    email: 'careers@phonepe.com'
  },
  {
    id: 29,
    title: 'Cloud Engineer',
    company: 'Razorpay',
    location: 'Bangalore',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 35,000',
    description: 'Build cloud infrastructure for payment solutions.',
    requirements: ['AWS', 'Terraform', 'Docker', 'Python'],
    posted: '4 days ago',
    domain: 'Fintech',
    minQualification: 'B.Tech',
    minCGPA: 7.8,
    companyType: 'Private',
    website: 'https://www.razorpay.com',
    email: 'careers@razorpay.com'
  },
  {
    id: 30,
    title: 'ML Engineer',
    company: 'Freshworks',
    location: 'Chennai',
    type: 'Remote',
    duration: '6 months',
    stipend: 'INR 32,000',
    description: 'Develop AI-powered customer experience solutions.',
    requirements: ['Python', 'TensorFlow', 'Scikit-learn', 'NLP'],
    posted: '5 days ago',
    domain: 'AI/ML',
    minQualification: 'M.Tech',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.freshworks.com',
    email: 'careers@freshworks.com'
  },
  {
    id: 31,
    title: 'Software Developer',
    company: 'Mindtree',
    location: 'Pune',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 30,000',
    description: 'Work on enterprise software solutions.',
    requirements: ['Java', 'Spring', 'Hibernate', 'MySQL'],
    posted: '3 days ago',
    domain: 'Enterprise Software',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.mindtree.com',
    email: 'careers@mindtree.com'
  },
  {
    id: 32,
    title: 'DevOps Engineer',
    company: 'Capgemini',
    location: 'Mumbai',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 32,000',
    description: 'Implement DevOps practices and CI/CD pipelines.',
    requirements: ['Jenkins', 'Docker', 'Kubernetes', 'AWS'],
    posted: '2 days ago',
    domain: 'DevOps',
    minQualification: 'B.Tech',
    minCGPA: 7.8,
    companyType: 'Private',
    website: 'https://www.capgemini.com',
    email: 'careers@capgemini.com'
  },
  {
    id: 33,
    title: 'QA Engineer',
    company: 'Cognizant',
    location: 'Chennai',
    type: 'Remote',
    duration: '4 months',
    stipend: 'INR 25,000',
    description: 'Ensure quality through automated testing.',
    requirements: ['Selenium', 'TestNG', 'Java', 'API Testing'],
    posted: '4 days ago',
    domain: 'Quality Assurance',
    minQualification: 'B.Tech',
    minCGPA: 7.0,
    companyType: 'Private',
    website: 'https://www.cognizant.com',
    email: 'careers@cognizant.com'
  },
  {
    id: 34,
    title: 'UI/UX Designer',
    company: 'Tech Mahindra',
    location: 'Hyderabad',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 28,000',
    description: 'Design user interfaces and experiences.',
    requirements: ['Figma', 'Adobe XD', 'Sketch', 'Prototyping'],
    posted: '1 week ago',
    domain: 'Design',
    minQualification: 'B.Des',
    minCGPA: 7.2,
    companyType: 'Private',
    website: 'https://www.techmahindra.com',
    email: 'careers@techmahindra.com'
  },
  {
    id: 35,
    title: 'Research Scientist',
    company: 'IIT Bombay',
    location: 'Mumbai',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 25,000',
    description: 'Conduct research in artificial intelligence.',
    requirements: ['Python', 'Research', 'Machine Learning', 'Publications'],
    posted: '5 days ago',
    domain: 'Research',
    minQualification: 'M.Tech',
    minCGPA: 8.5,
    companyType: 'Government',
    website: 'https://www.iitb.ac.in',
    email: 'research@iitb.ac.in'
  },
  {
    id: 36,
    title: 'Research Associate',
    company: 'IIT Delhi',
    location: 'Delhi',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 28,000',
    description: 'Research in computer science and engineering.',
    requirements: ['Python', 'Research Methodology', 'Data Analysis', 'Publications'],
    posted: '3 days ago',
    domain: 'Research',
    minQualification: 'M.Tech',
    minCGPA: 8.2,
    companyType: 'Government',
    website: 'https://www.iitd.ac.in',
    email: 'research@iitd.ac.in'
  },
  {
    id: 37,
    title: 'Software Engineer',
    company: 'IIT Madras',
    location: 'Chennai',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 26,000',
    description: 'Develop software for research projects.',
    requirements: ['C++', 'Python', 'Linux', 'Git'],
    posted: '4 days ago',
    domain: 'Research',
    minQualification: 'B.Tech',
    minCGPA: 8.0,
    companyType: 'Government',
    website: 'https://www.iitm.ac.in',
    email: 'careers@iitm.ac.in'
  },
  {
    id: 38,
    title: 'Data Scientist',
    company: 'IIT Kanpur',
    location: 'Kanpur',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 30,000',
    description: 'Work on data science research projects.',
    requirements: ['Python', 'R', 'Machine Learning', 'Statistics'],
    posted: '2 days ago',
    domain: 'Data Science',
    minQualification: 'M.Tech',
    minCGPA: 8.3,
    companyType: 'Government',
    website: 'https://www.iitk.ac.in',
    email: 'research@iitk.ac.in'
  },
  {
    id: 39,
    title: 'Blockchain Developer',
    company: 'Polygon',
    location: 'Mumbai',
    type: 'Remote',
    duration: '6 months',
    stipend: 'INR 45,000',
    description: 'Develop blockchain solutions and smart contracts.',
    requirements: ['Solidity', 'Web3.js', 'Ethereum', 'JavaScript'],
    posted: '1 day ago',
    domain: 'Blockchain',
    minQualification: 'B.Tech',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.polygon.technology',
    email: 'careers@polygon.technology'
  },
  {
    id: 40,
    title: 'Game Developer',
    company: 'Dream11',
    location: 'Mumbai',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 35,000',
    description: 'Develop gaming applications and features.',
    requirements: ['Unity', 'C#', 'Game Design', 'Mobile Development'],
    posted: '3 days ago',
    domain: 'Gaming',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.dream11.com',
    email: 'careers@dream11.com'
  },
  {
    id: 41,
    title: 'IoT Developer',
    company: 'Bosch India',
    location: 'Bangalore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 32,000',
    description: 'Develop IoT solutions for automotive industry.',
    requirements: ['C++', 'Embedded Systems', 'IoT', 'Sensors'],
    posted: '2 days ago',
    domain: 'IoT',
    minQualification: 'B.Tech',
    minCGPA: 7.8,
    companyType: 'Private',
    website: 'https://www.bosch.in',
    email: 'careers@bosch.in'
  },
  {
    id: 42,
    title: 'Cybersecurity Analyst',
    company: 'Cisco India',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '5 months',
    stipend: 'INR 38,000',
    description: 'Work on network security and threat analysis.',
    requirements: ['Network Security', 'Penetration Testing', 'CISSP', 'Python'],
    posted: '1 day ago',
    domain: 'Cybersecurity',
    minQualification: 'B.Tech',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.cisco.com',
    email: 'careers@cisco.com'
  },
  {
    id: 43,
    title: 'AR/VR Developer',
    company: 'Meta India',
    location: 'Hyderabad',
    type: 'Remote',
    duration: '6 months',
    stipend: 'INR 50,000',
    description: 'Develop augmented and virtual reality applications.',
    requirements: ['Unity', 'Unreal Engine', 'C#', 'VR/AR SDKs'],
    posted: '3 days ago',
    domain: 'AR/VR',
    minQualification: 'B.Tech',
    minCGPA: 8.5,
    companyType: 'Private',
    website: 'https://www.meta.com',
    email: 'careers@meta.com'
  },
  {
    id: 44,
    title: 'Robotics Engineer',
    company: 'DRDO',
    location: 'Delhi',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Work on defense robotics and automation systems.',
    requirements: ['Robotics', 'Control Systems', 'MATLAB', 'C++'],
    posted: '4 days ago',
    domain: 'Robotics',
    minQualification: 'M.Tech',
    minCGPA: 8.2,
    companyType: 'Government',
    website: 'https://www.drdo.gov.in',
    email: 'careers@drdo.gov.in'
  },
  {
    id: 45,
    title: 'Space Technology Intern',
    company: 'ISRO',
    location: 'Bangalore',
    type: 'On-site',
    duration: '6 months',
    stipend: 'INR 40,000',
    description: 'Work on satellite technology and space missions.',
    requirements: ['Aerospace Engineering', 'MATLAB', 'Simulink', 'C++'],
    posted: '5 days ago',
    domain: 'Aerospace',
    minQualification: 'M.Tech',
    minCGPA: 8.5,
    companyType: 'Government',
    website: 'https://www.isro.gov.in',
    email: 'careers@isro.gov.in'
  },
  {
    id: 46,
    title: 'Network Engineer',
    company: 'Bharti Airtel',
    location: 'Gurgaon',
    type: 'On-site',
    duration: '5 months',
    stipend: 'INR 30,000',
    description: 'Work on telecom network infrastructure.',
    requirements: ['Networking', 'Telecom', 'CCNA', 'Network Protocols'],
    posted: '2 days ago',
    domain: 'Telecommunications',
    minQualification: 'B.Tech',
    minCGPA: 7.5,
    companyType: 'Private',
    website: 'https://www.airtel.in',
    email: 'careers@airtel.in'
  },
  {
    id: 47,
    title: 'Software Developer',
    company: 'Reliance Jio',
    location: 'Mumbai',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 35,000',
    description: 'Develop telecom and digital services.',
    requirements: ['Java', 'Spring Boot', 'Microservices', 'REST APIs'],
    posted: '1 day ago',
    domain: 'Telecommunications',
    minQualification: 'B.Tech',
    minCGPA: 7.8,
    companyType: 'Private',
    website: 'https://www.jio.com',
    email: 'careers@jio.com'
  },
  {
    id: 48,
    title: 'Data Engineer',
    company: 'Nykaa',
    location: 'Mumbai',
    type: 'Remote',
    duration: '5 months',
    stipend: 'INR 32,000',
    description: 'Build data pipelines for e-commerce analytics.',
    requirements: ['Python', 'Apache Spark', 'Kafka', 'SQL'],
    posted: '3 days ago',
    domain: 'E-commerce',
    minQualification: 'B.Tech',
    minCGPA: 7.6,
    companyType: 'Private',
    website: 'https://www.nykaa.com',
    email: 'careers@nykaa.com'
  },
  {
    id: 49,
    title: 'Product Manager',
    company: 'CRED',
    location: 'Bangalore',
    type: 'On-site',
    duration: '4 months',
    stipend: 'INR 40,000',
    description: 'Manage fintech product development.',
    requirements: ['Product Management', 'Analytics', 'User Research', 'Agile'],
    posted: '4 days ago',
    domain: 'Fintech',
    minQualification: 'MBA',
    minCGPA: 8.0,
    companyType: 'Private',
    website: 'https://www.cred.club',
    email: 'careers@cred.club'
  },
  {
    id: 50,
    title: 'Full Stack Developer',
    company: 'Zerodha',
    location: 'Bangalore',
    type: 'Hybrid',
    duration: '6 months',
    stipend: 'INR 42,000',
    description: 'Develop trading and investment platforms.',
    requirements: ['Python', 'Django', 'React', 'PostgreSQL'],
    posted: '1 week ago',
    domain: 'Fintech',
    minQualification: 'B.Tech',
    minCGPA: 8.2,
    companyType: 'Private',
    website: 'https://www.zerodha.com',
    email: 'careers@zerodha.com'
  }
]

export default function InternshipsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('All')
  const [selectedDomain, setSelectedDomain] = useState('All')
  const [selectedCompanyType, setSelectedCompanyType] = useState('All')
  const [savedInternships, setSavedInternships] = useState<number[]>([])
  const { applications, addApplication } = useApplicationsStore()
  const searchParams = useSearchParams()
  const router = useRouter()

  // Handle URL parameters for filtering
  useEffect(() => {
    const companyParam = searchParams.get('company')
    if (companyParam) {
      setSearchTerm(companyParam)
    }
  }, [searchParams])

  // Get applied internship IDs from the applications store
  const appliedInternships = applications.map(app => app.internshipId)

  // Get unique domains and company types for filters
  const domains = [...new Set(allInternships.map(i => i.domain))].sort()
  const companyTypes = [...new Set(allInternships.map(i => i.companyType))].sort()

  const filteredInternships = allInternships.filter(internship => {
    const matchesSearch = internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         internship.requirements.some(req => req.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = selectedType === 'All' || internship.type === selectedType
    const matchesDomain = selectedDomain === 'All' || internship.domain === selectedDomain
    const matchesCompanyType = selectedCompanyType === 'All' || internship.companyType === selectedCompanyType
    return matchesSearch && matchesType && matchesDomain && matchesCompanyType
  })

  const handleSave = (id: number) => {
    setSavedInternships(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleApply = (internship: typeof allInternships[0]) => {
    // Add to applications store
    addApplication({
      internshipId: internship.id,
      internshipTitle: internship.title,
      company: internship.company
    })
    
    // Show success notification (you can add this later)
    console.log(`Applied to ${internship.title} at ${internship.company}`)
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold leading-6 text-gray-900">Available Internships</h1>
        <p className="mt-2 max-w-4xl text-sm text-gray-500">
          Discover exciting internship opportunities from top companies across various domains including technology, government, and research organizations.
        </p>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search internships, companies, domains, skills, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <FunnelIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="All">All Work Types</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="All">All Domains</option>
                {domains.map(domain => (
                  <option key={domain} value={domain}>{domain}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <AcademicCapIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedCompanyType}
                onChange={(e) => setSelectedCompanyType(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="All">All Company Types</option>
                {companyTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <span>Showing {filteredInternships.length} of {allInternships.length} internships</span>
          <div className="flex gap-4">
            <span>Saved: {savedInternships.length}</span>
            <span>Applied: {appliedInternships.length}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
        {filteredInternships.map((internship, index) => (
          <motion.div
            key={internship.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white overflow-hidden shadow rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <BriefcaseIcon className="h-8 w-8 text-blue-500" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">{internship.title}</h3>
                    <p className="text-sm text-gray-500">{internship.company}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleSave(internship.id)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    {savedInternships.includes(internship.id) ? (
                      <HeartIconSolid className="h-5 w-5 text-red-500" />
                    ) : (
                      <HeartIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">{internship.posted}</p>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {internship.type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-sm text-gray-600">{internship.description}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <MapPinIcon className="h-4 w-4 mr-1" />
                  {internship.location}
                </div>
                <div className="flex items-center">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  {internship.duration}
                </div>
                <div className="flex items-center">
                  <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                  {internship.stipend}
                </div>
                <div className="flex items-center">
                  <BuildingOfficeIcon className="h-4 w-4 mr-1" />
                  {internship.domain}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <AcademicCapIcon className="h-4 w-4 mr-1" />
                  Min: {internship.minQualification}
                </div>
                <div className="flex items-center">
                  <StarIcon className="h-4 w-4 mr-1" />
                  CGPA: {internship.minCGPA}+
                </div>
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    internship.companyType === 'Government' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {internship.companyType}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  {internship.requirements.map((req) => (
                    <span
                      key={req}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {req}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                {appliedInternships.includes(internship.id) ? (
                  <button disabled className="w-full bg-gray-400 text-white px-4 py-2 rounded-md cursor-not-allowed">
                    Applied ✓
                  </button>
                ) : (
                  <button 
                    onClick={() => handleApply(internship)}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
