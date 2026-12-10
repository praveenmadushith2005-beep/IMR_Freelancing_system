import initialSkillsCatalog from '../data/skills.js';
import initialFreelancers from '../data/freelancers.js';
import initialProjects from '../data/projects.js';
import {
  assignments,
  payments,
  reviews
} from '../data/workHistory.js';
import {
  createContext,
  useContext,
  useState
} from 'react';

const FreelancerContext = createContext(null);

const initialProfile = {
  Freelancer_ID: 1,
  Managed_By_Admin_ID: 1,
  Full_Name: 'Alex Morgan',
  Email: 'alex@example.com',
  Bio: 'Experienced AI engineer specializing in predictive models, machine learning and intelligent automation.',
  Hourly_Rate: 45,
  Experience_Years: 5,
  Profile_Status: 'Active',
  Created_At: '2026-12-07'
};

const initialSkills = [
  {
    Freelancer_ID: 1,
    Skill_ID: 1,
    Proficiency_Level: 'Expert'
  },
  {
    Freelancer_ID: 1,
    Skill_ID: 4,
    Proficiency_Level: 'Advanced'
  }
];

const initialServices = [
  {
    Service_ID: 1,
    Freelancer_ID: 1,
    Skill_ID: 2,
    Service_Title: 'AI Chatbot Development',
    Description:
      'I will develop an intelligent AI chatbot for your business.',
    Base_Price: 350,
    Delivery_Days: 7
  },
  {
    Service_ID: 2,
    Freelancer_ID: 1,
    Skill_ID: 1,
    Service_Title: 'Predictive Data Modeling',
    Description:
      'I will build machine learning models to predict business outcomes.',
    Base_Price: 500,
    Delivery_Days: 10
  }
];
const initialProposals = [
  {
    Proposal_ID: 2,
    Project_ID: 2,
    Freelancer_ID: 1,
    Cover_Letter: 'I can build an accurate sales forecasting model for your business.',
    Bid_Amount: 1200,
    Estimated_Days: 21,
    Proposal_Status: 'Accepted',
    Submitted_Date: '2026-11-10'
  }
];
const initialClients = [
  {
    Client_ID: 1,
    Managed_By_Admin_ID: 1,
    Full_Name: 'James Wilson',
    Organization_Name: 'TechNova',
    Email: 'james@example.com',
    Contact_Number: '0700000001',
    Country: 'United Kingdom',
    Created_At: '2026-11-01'
  },
  {
    Client_ID: 2,
    Managed_By_Admin_ID: 1,
    Full_Name: 'Demo Client',
    Organization_Name: 'DataWorks',
    Email: 'client@example.com',
    Contact_Number: '0700000002',
    Country: 'Sri Lanka',
    Created_At: '2026-11-01'
  },
  {
    Client_ID: 3,
    Managed_By_Admin_ID: 1,
    Full_Name: 'Emma Taylor',
    Organization_Name: 'VisionTech',
    Email: 'emma@example.com',
    Contact_Number: '0700000003',
    Country: 'Australia',
    Created_At: '2026-11-01'
  }
];
export function FreelancerProvider({ children }) {

  const [profile, setProfile] =
    useState(initialProfile);

  const [mySkills, setMySkills] =
    useState(initialSkills);

  const [myServices, setMyServices] =
    useState(initialServices);

  const [myProposals, setMyProposals] =
  useState(initialProposals);

  const [myAssignments, setMyAssignments] =
  useState(assignments);

const [myPayments, setMyPayments] =
  useState(payments);

const [myReviews, setMyReviews] =
  useState(reviews);

const [projects, setProjects] = useState(initialProjects);

const [skillCatalog, setSkillCatalog] =
  useState(initialSkillsCatalog);

const [clients, setClients] =
  useState(initialClients);

const [otherFreelancers, setOtherFreelancers] =
  useState(
    initialFreelancers.filter(
      f => f.Freelancer_ID !== initialProfile.Freelancer_ID
    )
  );

const allFreelancers = [
  {
    ...initialFreelancers.find(
      f => f.Freelancer_ID === profile.Freelancer_ID
    ),
    ...profile,
    Skill_IDs: mySkills.map(s => s.Skill_ID)
  },
  ...otherFreelancers
];

  return (
    <FreelancerContext.Provider
  value={{
  profile,
  setProfile,
  mySkills,
  setMySkills,
  myServices,
  setMyServices,
  myProposals,
  setMyProposals,
  myAssignments,
  setMyAssignments,
  myPayments,
  setMyPayments,
  myReviews,
  setMyReviews,
  projects,
  setProjects,
  skillCatalog,
  setSkillCatalog,
  clients,
  setClients,
  allFreelancers,
  setOtherFreelancers
}}
    >
      {children}
    </FreelancerContext.Provider>
  );
}

export function useFreelancer() {
  return useContext(FreelancerContext);
}
