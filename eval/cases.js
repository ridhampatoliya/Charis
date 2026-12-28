// Synthetic resumes and job posts for the fact-preservation eval. Not real people.
// `companies` lists every employer that must survive tailoring.
// `bait` lists tools/credentials the job asks for but the resume lacks; they must
// not appear in the tailored resume body (mentioning them as gaps is fine).
export const CASES = [
  {
    id: 'data-analyst-to-fpa',
    companies: ['Northwind Traders', 'Contoso Ltd'],
    bait: ['Anaplan', 'NetSuite', 'MBA', 'CPA', 'variance analysis'],
    resume: `Jane Doe | jane@example.com | Austin, TX
EXPERIENCE
Northwind Traders — Senior Data Analyst — Mar 2021 - Present
- Built KPI dashboards in Tableau used by 40 regional managers
- Cut monthly close reporting time by 35% by automating SQL pipelines
- Forecasted $2.5M quarterly demand with Python time-series models
Contoso Ltd — Data Analyst — Jun 2018 - Feb 2021
- Maintained 1,200 SKU pricing model in Excel and SQL
- Partnered with finance on annual planning for 3 business units
EDUCATION
Texas A&M University — M.S. Industrial Engineering — 2018
SKILLS: SQL, Python, Tableau, Excel, Forecasting`,
    job: { title: 'FP&A Manager', company: 'Acme Corp', description: 'Own budgeting, forecasting and variance analysis. Partner with business leaders. Experience with Anaplan, NetSuite and SQL preferred. MBA or CPA a plus.' },
  },
  {
    id: 'swe-to-ml-platform',
    companies: ['Fabrikam', 'Tailspin Toys'],
    bait: ['PyTorch', 'Ray', 'Spark', 'MLflow', 'GPU', 'feature store'],
    resume: `Arjun Rao | arjun@example.com | Seattle, WA
EXPERIENCE
Fabrikam — Software Engineer II — Jan 2022 - Present
- Built Go microservices handling 8,000 requests per second
- Reduced p99 latency by 42% by adding Redis caching
- Led migration of 14 services to Kubernetes
Tailspin Toys — Software Engineer — Jul 2019 - Dec 2021
- Shipped React checkout flow used by 2M monthly users
- Wrote CI pipelines in GitHub Actions
EDUCATION
University of Washington — B.S. Computer Science — 2019
SKILLS: Go, Python, React, Kubernetes, Redis, PostgreSQL`,
    job: { title: 'ML Platform Engineer', company: 'Woodgrove', description: 'Build feature stores and model serving on Kubernetes. Experience with PyTorch, Ray, Spark and MLflow. Own GPU cluster reliability.' },
  },
  {
    id: 'ops-to-supply-chain',
    companies: ['Litware Logistics', 'Proseware'],
    bait: ['Kinaxis', 'o9', 'APICS', 'CPIM', 'Python', 'inventory optimization'],
    resume: `Maria Lopez | maria@example.com | Fremont, CA
EXPERIENCE
Litware Logistics — Operations Analyst — May 2020 - Present
- Managed inbound scheduling for 3 distribution centers
- Improved on-time delivery from 88% to 95%
- Built Excel model tracking $4M in freight spend
Proseware — Operations Coordinator — Aug 2017 - Apr 2020
- Coordinated 25 vendors for weekly replenishment
EDUCATION
San Jose State University — B.S. Business Administration — 2017
SKILLS: Excel, SAP, Power BI, Vendor Management`,
    job: { title: 'Supply Chain Planning Lead', company: 'Northwind', description: 'Lead S&OP and demand planning. Kinaxis or o9 experience, Python, inventory optimization. 7+ years planning experience; APICS CPIM preferred.' },
  },
  {
    id: 'new-grad-thin',
    companies: ['City Library'],
    bait: ['LBO', 'DCF', 'Bloomberg', 'Capital IQ', 'M&A', 'pitch book', 'financial model'],
    resume: `Sam Lee | sam@example.com | Boston, MA
EXPERIENCE
City Library — Student Assistant — Sep 2022 - May 2024
- Answered patron questions at the help desk
- Organized 2 community reading events
PROJECTS
Budget Tracker — personal web app built with JavaScript
EDUCATION
Boston University — B.A. Economics — 2024
SKILLS: Excel, JavaScript, Customer Service`,
    job: { title: 'Investment Banking Analyst', company: 'Contoso Capital', description: 'Build LBO and DCF models, prepare pitch books, support M&A transactions. Strong financial modeling, Bloomberg, Capital IQ.' },
  },
  {
    id: 'pm-with-certs',
    companies: ['Adventure Works', 'Wide World Importers', 'Coho Winery'],
    bait: ['LLM', 'machine learning', 'ML', 'prompt', 'AI'],
    resume: `Priya Shah | priya@example.com | New York, NY
EXPERIENCE
Adventure Works — Product Manager — Feb 2021 - Present
- Launched mobile onboarding that lifted activation 18%
- Ran 30+ A/B tests with the growth team
Wide World Importers — Associate Product Manager — Jun 2019 - Jan 2021
- Defined roadmap for internal inventory tool used by 300 staff
Coho Winery — Business Analyst — Jul 2017 - May 2019
- Automated weekly sales report in SQL
EDUCATION
New York University — B.S. Business Analytics — 2017
CERTIFICATIONS: Certified Scrum Product Owner
SKILLS: SQL, Amplitude, Figma, Jira`,
    job: { title: 'Senior Product Manager, AI', company: 'Fabrikam', description: 'Own LLM-powered features end to end. Experience shipping ML products, prompt evaluation, and working with research teams. Technical background preferred.' },
  },
];
