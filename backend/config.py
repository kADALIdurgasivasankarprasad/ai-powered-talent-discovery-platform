"""
Shared configuration and in-memory data store
"""

# Google Gemini API Configuration
GEMINI_API_KEY = "AIzaSyD8MI4qP3cOxanM2twy6TEEmveHxKQ_1SM"

data_store = {
    "jobs": [
        {
            "id": 1,
            "title": "Senior Frontend Engineer",
            "department": "Engineering",
            "location": "Remote",
            "type": "Full-time",
            "status": "Active",
            "description": "Looking for an experienced frontend engineer with React expertise to build modern web applications.",
            "requiredSkills": ["React", "TypeScript", "CSS", "JavaScript", "Git"],
            "experience": 5,
            "salary": "$120k - $160k",
            "createdAt": "2024-01-15T00:00:00Z"
        },
        {
            "id": 2,
            "title": "Product Manager",
            "department": "Product",
            "location": "New York",
            "type": "Full-time",
            "status": "Active",
            "description": "Lead product strategy and roadmap for our core platform.",
            "requiredSkills": ["Product Strategy", "Agile", "Data Analysis", "Communication"],
            "experience": 4,
            "salary": "$130k - $170k",
            "createdAt": "2024-01-10T00:00:00Z"
        },
        {
            "id": 3,
            "title": "Backend Developer",
            "department": "Engineering",
            "location": "Remote",
            "type": "Full-time",
            "status": "Active",
            "description": "Build scalable APIs and microservices using Python and Node.js.",
            "requiredSkills": ["Python", "Node.js", "PostgreSQL", "AWS", "Docker"],
            "experience": 4,
            "salary": "$110k - $150k",
            "createdAt": "2024-01-08T00:00:00Z"
        }
    ],
    "candidates": [
        {
            "id": 1,
            "name": "Sarah Johnson",
            "email": "sarah.johnson@email.com",
            "phone": "555-0101",
            "skills": ["React", "TypeScript", "JavaScript", "CSS", "Node.js", "Git"],
            "experience": 6,
            "status": "Interview",
            "appliedJobId": 1,
            "resumeText": "Senior frontend developer with 6 years of experience building scalable web applications using React and TypeScript.",
            "createdAt": "2024-01-16T00:00:00Z"
        },
        {
            "id": 2,
            "name": "Michael Chen",
            "email": "michael.chen@email.com",
            "phone": "555-0102",
            "skills": ["Python", "Node.js", "PostgreSQL", "AWS", "Docker", "Kubernetes"],
            "experience": 5,
            "status": "Screening",
            "appliedJobId": 3,
            "resumeText": "Backend engineer specializing in distributed systems and cloud architecture with 5 years experience.",
            "createdAt": "2024-01-14T00:00:00Z"
        }
    ]
}
