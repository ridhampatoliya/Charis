// Synthetic resume used across tests. Not a real person.
export const ORIGINAL_TEXT = `Jane Doe
jane.doe@example.com | (555) 123-4567 | linkedin.com/in/janedoe | Austin, TX

EXPERIENCE
Northwind Traders — Senior Data Analyst, Austin, TX — Mar 2021 - Present
- Built KPI dashboards in Tableau used by 40 regional managers
- Cut monthly close reporting time by 35% by automating SQL pipelines
- Forecasted $2.5M quarterly demand with Python time-series models

Contoso Ltd — Data Analyst, Dallas, TX — Jun 2018 - Feb 2021
- Maintained 1,200 SKU pricing model in Excel and SQL
- Partnered with finance on annual planning for 3 business units

EDUCATION
Texas A&M University — M.S. Industrial Engineering — 2018
University of Houston — B.S. Mechanical Engineering — 2016

SKILLS
SQL, Python, Tableau, Excel, Forecasting

CERTIFICATIONS
AWS Certified Cloud Practitioner`;

export function validTailored() {
  return {
    name: 'Jane Doe',
    contact: {
      email: 'jane.doe@example.com',
      phone: '(555) 123-4567',
      linkedin: 'linkedin.com/in/janedoe',
      location: 'Austin, TX',
    },
    summary: 'Data analyst with forecasting and KPI reporting experience across 2 companies, focused on finance partnerships.',
    experience: [
      {
        company: 'Northwind Traders',
        location: 'Austin, TX',
        title: 'Senior Data Analyst',
        dates: 'Mar 2021 – Present',
        bullets: [
          'Forecasted $2.5M quarterly demand using Python time-series models',
          'Automated SQL reporting pipelines, cutting monthly close time by 35%',
          'Delivered Tableau KPI dashboards for 40 regional managers',
        ],
      },
      {
        company: 'Contoso Ltd',
        location: 'Dallas, TX',
        title: 'Data Analyst',
        dates: 'Jun 2018 – Feb 2021',
        bullets: [
          'Owned a 1200-SKU pricing model in Excel and SQL',
          'Supported annual planning with finance for 3 business units',
        ],
      },
    ],
    education: [
      { school: 'Texas A&M University', degree: 'M.S. Industrial Engineering', dates: '2018' },
      { school: 'University of Houston', degree: 'B.S. Mechanical Engineering', dates: '2016' },
    ],
    skills: { Analytics: ['SQL', 'Python', 'Forecasting'], Tools: ['Tableau', 'Excel'] },
    certifications: [{ name: 'AWS Certified Cloud Practitioner' }],
    alignmentSummary: 'Strong match on forecasting and SQL.',
    alignmentGaps: ['No direct Salesforce experience shown.'],
    totalWords: 120,
    changes: 'Reordered bullets to lead with forecasting.',
  };
}
