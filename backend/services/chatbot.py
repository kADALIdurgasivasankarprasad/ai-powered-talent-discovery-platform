"""
AI Chatbot Module - Powered by Google Gemini
=============================================================
Provides conversational AI capabilities:
- Answers ANY question (general knowledge + talent discovery)
- FULL resume reading and analysis with RAG
- Integrates with Google Gemini API for intelligent responses
- Deep resume understanding and candidate insights
- Context-aware for recruiter and candidate modes
"""

import requests
import json
from typing import Dict, List, Optional
from config import GEMINI_API_KEY

# Import vector search for RAG
try:
    from services.vector_store import search_resumes, get_all_resumes, get_stats
    VECTOR_STORE_AVAILABLE = True
except ImportError:
    VECTOR_STORE_AVAILABLE = False
    print("[WARNING] Vector store not available for RAG")


class TalentChatbot:
    """AI Chatbot for talent discovery assistance - Powered by Google Gemini"""

    def __init__(self):
        self.api_key = GEMINI_API_KEY
        self.model_name = "gemini-2.5-flash"
        self.api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent"
        self.gemini_available = self._check_gemini()
        self.conversation_history: List[Dict] = []
        self.context = {
            "candidates": [],
            "jobs": [],
            "mode": "recruiter"  # or "candidate"
        }
        print(f"[OK] Gemini AI chatbot initialized successfully")

    def _check_gemini(self) -> bool:
        """Check if Gemini API is available"""
        try:
            # Test the API with a simple request
            headers = {'Content-Type': 'application/json'}
            data = {
                "contents": [{
                    "parts": [{"text": "test"}]
                }]
            }
            response = requests.post(
                f"{self.api_url}?key={self.api_key}",
                headers=headers,
                json=data,
                timeout=10
            )
            if response.status_code == 200:
                print(f"[OK] Google Gemini API connected successfully")
                return True
            else:
                print(f"[WARNING] Gemini API check failed: {response.status_code} - {response.text}")
                return False
        except Exception as e:
            print(f"[WARNING] Gemini API check failed: {e}")
            return False

    def set_context(self, candidates: List[Dict] = None, jobs: List[Dict] = None, mode: str = None):
        """Set the context for the chatbot"""
        if candidates is not None:
            self.context["candidates"] = candidates
        if jobs is not None:
            self.context["jobs"] = jobs
        if mode is not None:
            self.context["mode"] = mode

    def _build_system_prompt(self) -> str:
        """Build comprehensive system prompt - General Q&A + Talent Discovery Expert"""
        mode = self.context.get("mode", "recruiter")

        base_prompt = """You are an advanced AI assistant with two core capabilities:

## 1. GENERAL KNOWLEDGE ASSISTANT
You can answer ANY question on any topic including:
- Technical questions (programming, technology, science, math)
- Business and career advice
- General knowledge and explanations
- Problem-solving and analysis
- Writing assistance and communication

## 2. TALENT DISCOVERY EXPERT
You have access to a resume database and can:
- Search and analyze candidate resumes in detail
- Match candidates to job requirements
- Extract insights from resume data
- Compare candidates and their qualifications
- Provide hiring recommendations

## RESUME READING CAPABILITIES
When resume data is provided in the context:
- Read and analyze ALL details (skills, experience, education, projects)
- Answer specific questions about any candidate
- Compare multiple candidates
- Identify strengths, weaknesses, and skill gaps
- Provide detailed summaries of qualifications

## RESPONSE GUIDELINES
- Be helpful, accurate, and comprehensive
- For resume queries, cite specific data from the resumes provided
- For general questions, provide thorough explanations
- Be professional but conversational
- If you don't know something, say so honestly
- Use markdown formatting for readability"""

        if mode == "recruiter":
            return base_prompt + """

## RECRUITER MODE ACTIVE
Focus on helping recruiters:
- Find the best candidates for positions
- Analyze candidate qualifications
- Understand pipeline metrics
- Provide hiring insights and recommendations"""
        else:
            return base_prompt + """

## CANDIDATE MODE ACTIVE
Focus on helping job seekers:
- Understand their match scores
- Improve resume presentation
- Prepare for interviews
- Provide career guidance"""

    def _build_context_message(self) -> str:
        """Build context message with current data"""
        context_parts = []

        candidates = self.context.get("candidates", [])
        jobs = self.context.get("jobs", [])

        if candidates:
            context_parts.append(f"Current candidates in system: {len(candidates)}")
            status_counts = {}
            for c in candidates:
                status = c.get('status', 'Unknown')
                status_counts[status] = status_counts.get(status, 0) + 1
            context_parts.append(f"Status breakdown: {status_counts}")

            # Top skills
            all_skills = []
            for c in candidates:
                all_skills.extend(c.get('skills', []))
            skill_counts = {}
            for s in all_skills:
                skill_counts[s] = skill_counts.get(s, 0) + 1
            top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:5]
            if top_skills:
                context_parts.append(f"Top skills in pool: {[s[0] for s in top_skills]}")

        if jobs:
            active_jobs = [j for j in jobs if j.get('status') == 'Active']
            context_parts.append(f"Active jobs: {len(active_jobs)}")
            if active_jobs:
                job_titles = [j.get('title', 'Unknown') for j in active_jobs[:5]]
                context_parts.append(f"Open positions: {job_titles}")

        return "\n".join(context_parts) if context_parts else "No data currently loaded."

    def _search_relevant_resumes(self, query: str, limit: int = 5) -> str:
        """Search for relevant resumes using RAG - FULL resume details for comprehensive analysis"""
        if not VECTOR_STORE_AVAILABLE:
            return ""

        try:
            results = search_resumes(query, limit)
            if not results:
                return ""

            context_parts = [f"\n=== CANDIDATE RESUMES FROM DATABASE ({len(results)} found) ==="]
            context_parts.append("Use this data to answer questions about candidates:\n")

            for i, resume in enumerate(results, 1):
                parts = [f"\n{'='*50}"]
                parts.append(f"CANDIDATE {i}: {resume.get('name', 'Unknown')}")
                parts.append(f"Match Relevance Score: {resume.get('score', 0):.0%}")
                parts.append(f"{'='*50}")

                # Contact Information
                parts.append(f"\n📧 Email: {resume.get('email', 'Not provided')}")
                parts.append(f"📱 Phone: {resume.get('phone', 'Not provided')}")

                # Experience
                exp = resume.get('experience', 0)
                parts.append(f"\n💼 EXPERIENCE: {exp} years")

                # Skills - Full list
                if resume.get('skills'):
                    skills = resume['skills'] if isinstance(resume['skills'], list) else [resume['skills']]
                    parts.append(f"\n🛠️ SKILLS ({len(skills)} total):")
                    parts.append(f"   {', '.join(skills)}")

                # Education - Full details
                if resume.get('education'):
                    edu = resume['education']
                    parts.append(f"\n🎓 EDUCATION:")
                    if isinstance(edu, list):
                        for e in edu:
                            if isinstance(e, dict):
                                parts.append(f"   • {e.get('degree', '')} - {e.get('institution', '')} ({e.get('year', '')})")
                            else:
                                parts.append(f"   • {e}")
                    else:
                        parts.append(f"   {edu}")

                # Work History
                if resume.get('work_history'):
                    parts.append(f"\n💼 WORK HISTORY:")
                    for job in resume['work_history'][:5]:
                        if isinstance(job, dict):
                            parts.append(f"   • {job.get('title', 'N/A')} at {job.get('company', 'N/A')}")
                            parts.append(f"     Duration: {job.get('duration', 'N/A')}")
                            if job.get('responsibilities'):
                                parts.append(f"     Responsibilities: {job.get('responsibilities', '')[:200]}")
                        else:
                            parts.append(f"   • {job}")

                # Certifications
                if resume.get('certifications'):
                    parts.append(f"\n📜 CERTIFICATIONS:")
                    certs = resume['certifications']
                    if isinstance(certs, list):
                        for cert in certs[:5]:
                            parts.append(f"   • {cert}")
                    else:
                        parts.append(f"   {certs}")

                # Projects
                if resume.get('projects'):
                    parts.append(f"\n🚀 PROJECTS:")
                    projects = resume['projects']
                    if isinstance(projects, list):
                        for proj in projects[:3]:
                            if isinstance(proj, dict):
                                parts.append(f"   • {proj.get('name', 'Project')}: {proj.get('description', '')[:150]}")
                            else:
                                parts.append(f"   • {proj}")

                # Summary/Profile
                if resume.get('summary'):
                    summary = resume['summary']
                    parts.append(f"\n📝 PROFESSIONAL SUMMARY:")
                    parts.append(f"   {summary[:500]}{'...' if len(summary) > 500 else ''}")

                # Full resume text if available
                if resume.get('resume_text'):
                    text = resume['resume_text']
                    parts.append(f"\n📄 FULL RESUME TEXT:")
                    parts.append(f"   {text[:1000]}{'...' if len(text) > 1000 else ''}")

                context_parts.append("\n".join(parts))

            return "\n".join(context_parts)
        except Exception as e:
            print(f"[WARNING] RAG search failed: {e}")
            return ""

    def _get_all_resumes_summary(self) -> str:
        """Get detailed summary of all stored resumes"""
        if not VECTOR_STORE_AVAILABLE:
            return ""

        try:
            stats = get_stats()
            resumes = get_all_resumes(limit=50)

            if not resumes:
                return "No resumes stored in database yet."

            parts = [f"\n=== COMPLETE RESUME DATABASE ({stats.get('total_resumes', len(resumes))} candidates) ===\n"]

            # Aggregate statistics
            all_skills = []
            total_exp = 0
            for r in resumes:
                skills = r.get('skills', [])
                if isinstance(skills, list):
                    all_skills.extend(skills)
                total_exp += r.get('experience', 0)

            # Skill frequency
            skill_counts = {}
            for s in all_skills:
                skill_counts[s] = skill_counts.get(s, 0) + 1
            top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:10]

            parts.append("📊 DATABASE OVERVIEW:")
            parts.append(f"   Total Candidates: {len(resumes)}")
            parts.append(f"   Average Experience: {total_exp/len(resumes):.1f} years")
            parts.append(f"   Top Skills: {', '.join([s[0] for s in top_skills[:5]])}")
            parts.append("")

            parts.append("👥 ALL CANDIDATES:")
            for i, resume in enumerate(resumes, 1):
                name = resume.get('name', 'Unknown')
                email = resume.get('email', 'N/A')
                skills = resume.get('skills', [])
                skills_str = ', '.join(skills[:6]) if isinstance(skills, list) else str(skills)
                exp = resume.get('experience', 0)
                summary = resume.get('summary', '')[:100]

                parts.append(f"\n{i}. {name}")
                parts.append(f"   📧 {email} | 💼 {exp} years experience")
                parts.append(f"   🛠️ Skills: {skills_str}")
                if summary:
                    parts.append(f"   📝 {summary}...")

            return "\n".join(parts)
        except Exception as e:
            print(f"[WARNING] Failed to get resumes: {e}")
            return ""

    def _get_resume_by_name(self, name: str) -> str:
        """Get detailed resume for a specific candidate by name"""
        if not VECTOR_STORE_AVAILABLE:
            return ""

        try:
            # Search for the specific person
            results = search_resumes(name, limit=5)

            # Filter for exact or close name matches
            matching = []
            name_lower = name.lower()
            for r in results:
                r_name = r.get('name', '').lower()
                if name_lower in r_name or r_name in name_lower:
                    matching.append(r)

            if not matching:
                # Return closest match if no exact match
                matching = results[:1] if results else []

            if not matching:
                return f"No resume found for '{name}'"

            resume = matching[0]
            parts = [f"\n=== DETAILED RESUME: {resume.get('name', 'Unknown')} ===\n"]

            # Full details
            parts.append(f"📧 Email: {resume.get('email', 'N/A')}")
            parts.append(f"📱 Phone: {resume.get('phone', 'N/A')}")
            parts.append(f"💼 Experience: {resume.get('experience', 0)} years")

            if resume.get('skills'):
                skills = resume['skills']
                parts.append(f"\n🛠️ ALL SKILLS ({len(skills) if isinstance(skills, list) else 1}):")
                if isinstance(skills, list):
                    parts.append(f"   {', '.join(skills)}")
                else:
                    parts.append(f"   {skills}")

            if resume.get('education'):
                parts.append(f"\n🎓 EDUCATION:")
                edu = resume['education']
                if isinstance(edu, list):
                    for e in edu:
                        parts.append(f"   • {e}")
                else:
                    parts.append(f"   {edu}")

            if resume.get('work_history'):
                parts.append(f"\n💼 COMPLETE WORK HISTORY:")
                for job in resume['work_history']:
                    if isinstance(job, dict):
                        parts.append(f"   • {job.get('title', 'N/A')} at {job.get('company', 'N/A')}")
                        parts.append(f"     {job.get('duration', '')}")
                        if job.get('responsibilities'):
                            parts.append(f"     {job['responsibilities']}")
                    else:
                        parts.append(f"   • {job}")

            if resume.get('certifications'):
                parts.append(f"\n📜 CERTIFICATIONS:")
                for cert in resume['certifications']:
                    parts.append(f"   • {cert}")

            if resume.get('projects'):
                parts.append(f"\n🚀 PROJECTS:")
                for proj in resume['projects']:
                    if isinstance(proj, dict):
                        parts.append(f"   • {proj.get('name', 'Project')}")
                        parts.append(f"     {proj.get('description', '')}")
                    else:
                        parts.append(f"   • {proj}")

            if resume.get('summary'):
                parts.append(f"\n📝 PROFESSIONAL SUMMARY:")
                parts.append(f"   {resume['summary']}")

            if resume.get('resume_text'):
                parts.append(f"\n📄 FULL RESUME TEXT:")
                parts.append(f"   {resume['resume_text']}")

            return "\n".join(parts)
        except Exception as e:
            print(f"[WARNING] Failed to get resume: {e}")
            return ""

    def _detect_query_type(self, message: str) -> Dict:
        """Detect the type of query to determine RAG strategy"""
        msg_lower = message.lower()

        query_info = {
            "needs_resumes": False,
            "wants_all": False,
            "specific_person": None,
            "is_general": True
        }

        # Resume/candidate related keywords
        resume_keywords = [
            "resume", "candidate", "applicant", "skill", "experience", "hire",
            "who", "find", "search", "match", "qualified", "developer", "engineer",
            "python", "java", "react", "javascript", "aws", "education", "degree",
            "certification", "project", "work history", "background"
        ]

        # Check for all resumes request
        all_keywords = ["all resume", "all candidate", "list", "show all", "everyone", "database", "stored"]

        # Check for specific person
        name_patterns = ["about ", "tell me about ", "who is ", "resume of ", "resume for ", "details on "]

        if any(kw in msg_lower for kw in all_keywords):
            query_info["wants_all"] = True
            query_info["needs_resumes"] = True
            query_info["is_general"] = False

        if any(kw in msg_lower for kw in resume_keywords):
            query_info["needs_resumes"] = True
            query_info["is_general"] = False

        # Extract specific name if mentioned
        for pattern in name_patterns:
            if pattern in msg_lower:
                start = msg_lower.find(pattern) + len(pattern)
                rest = message[start:].strip()
                # Take first few words as potential name
                potential_name = " ".join(rest.split()[:3]).strip("?.,!")
                if len(potential_name) > 2:
                    query_info["specific_person"] = potential_name
                    query_info["needs_resumes"] = True
                    query_info["is_general"] = False

        return query_info

    def _call_gemini(self, user_message: str) -> Optional[str]:
        """Call Gemini API for response - handles ANY question with RAG context"""
        if not self.gemini_available:
            return None

        try:
            # Analyze query to determine RAG strategy
            query_info = self._detect_query_type(user_message)
            rag_context = ""

            # Build appropriate RAG context
            if query_info["wants_all"]:
                rag_context = self._get_all_resumes_summary()
            elif query_info["specific_person"]:
                rag_context = self._get_resume_by_name(query_info["specific_person"])
                # Also do a general search in case name detection wasn't perfect
                rag_context += "\n" + self._search_relevant_resumes(user_message, limit=3)
            elif query_info["needs_resumes"]:
                rag_context = self._search_relevant_resumes(user_message, limit=5)

            # Build comprehensive prompt
            system_prompt = self._build_system_prompt()

            # Add instruction for using resume data
            if rag_context:
                system_prompt += """

## RESUME DATA PROVIDED
You have been given resume data below. Use this data to:
- Answer questions about specific candidates
- Compare candidates
- Make recommendations
- Cite specific skills, experience, and qualifications
Always reference the actual data - don't make up information."""

            # Build full prompt
            full_prompt = system_prompt + "\n\n"

            # Add context
            context_msg = self._build_context_message()
            if context_msg and context_msg != "No data currently loaded.":
                full_prompt += f"PLATFORM DATA:\n{context_msg}\n\n"

            # Add RAG context if available
            if rag_context:
                full_prompt += f"{rag_context}\n\n"

            # Add conversation history (last 6 exchanges)
            if self.conversation_history:
                full_prompt += "CONVERSATION HISTORY:\n"
                for msg in self.conversation_history[-12:]:
                    role = msg.get("role", "").upper()
                    content = msg.get("content", "")
                    full_prompt += f"{role}: {content}\n"
                full_prompt += "\n"

            # Add current user message
            full_prompt += f"USER: {user_message}\n\nASSISTANT:"

            # Call Gemini REST API
            headers = {'Content-Type': 'application/json'}
            data = {
                "contents": [{
                    "parts": [{"text": full_prompt}]
                }],
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 2048,
                }
            }

            response = requests.post(
                f"{self.api_url}?key={self.api_key}",
                headers=headers,
                json=data,
                timeout=30
            )

            if response.status_code == 200:
                result = response.json()
                # Extract text from response
                if 'candidates' in result and len(result['candidates']) > 0:
                    candidate = result['candidates'][0]
                    if 'content' in candidate and 'parts' in candidate['content']:
                        parts = candidate['content']['parts']
                        if len(parts) > 0 and 'text' in parts[0]:
                            return parts[0]['text']
                print(f"[WARNING] Unexpected Gemini response format: {result}")
                return None
            else:
                print(f"[ERROR] Gemini API error: {response.status_code} - {response.text}")
                return None

        except Exception as e:
            print(f"[ERROR] Gemini API error: {e}")
            return None

    def _rule_based_response(self, user_message: str) -> str:
        """Enhanced fallback response - RAG-powered resume analysis + general help"""
        msg = user_message.lower()
        candidates = self.context.get("candidates", [])
        jobs = self.context.get("jobs", [])
        query_info = self._detect_query_type(user_message)

        # RAG Search - for any specific query about skills, candidates, etc.
        search_keywords = ["find", "search", "who has", "with skill", "experience in",
                          "know", "python", "java", "react", "developer", "engineer",
                          "candidate with", "resume", "looking for"]
        if any(kw in msg for kw in search_keywords) and VECTOR_STORE_AVAILABLE:
            try:
                results = search_resumes(user_message, limit=5)
                if results:
                    response = f"**Found {len(results)} matching candidates:**\n\n"
                    for i, r in enumerate(results, 1):
                        skills = r.get('skills', [])[:6]
                        response += f"{i}. **{r.get('name', 'Unknown')}** (Match: {r.get('score', 0):.0%})\n"
                        response += f"   Experience: {r.get('experience', 0)} years\n"
                        response += f"   Skills: {', '.join(skills)}\n"
                        response += f"   Email: {r.get('email', 'N/A')}\n\n"
                    return response
            except Exception as e:
                print(f"RAG search error: {e}")

        # Show all resumes
        if any(kw in msg for kw in ["all resume", "all candidate", "list resume", "show resume", "everyone", "stored"]):
            if VECTOR_STORE_AVAILABLE:
                try:
                    resumes = get_all_resumes(limit=20)
                    stats = get_stats()
                    if resumes:
                        response = f"**All Stored Resumes ({stats.get('total_resumes', len(resumes))} total):**\n\n"
                        for i, r in enumerate(resumes, 1):
                            skills = r.get('skills', [])[:4]
                            response += f"{i}. **{r.get('name', 'Unknown')}** - {r.get('experience', 0)} yrs\n"
                            response += f"   Skills: {', '.join(skills)}\n"
                        return response
                    else:
                        return "No resumes stored yet. Upload some resumes to get started!"
                except Exception as e:
                    print(f"Error getting resumes: {e}")

        # Best candidate queries
        if "best candidate" in msg or "top candidate" in msg or "recommend" in msg:
            if not candidates:
                return "There are no candidates in the system yet. Upload some resumes to get started!"

            active_jobs = [j for j in jobs if j.get('status') == 'Active']
            if not active_jobs:
                return "There are no active jobs to match against. Create a job posting first."

            # Find candidates with highest match potential
            sorted_candidates = sorted(candidates, key=lambda x: x.get('experience', 0), reverse=True)
            top = sorted_candidates[:3]

            response = f"Based on experience and skills, here are the top candidates:\n\n"
            for i, c in enumerate(top, 1):
                skills = ", ".join(c.get('skills', [])[:4])
                response += f"{i}. **{c.get('name', 'Unknown')}** - {c.get('experience', 0)} years exp\n"
                response += f"   Skills: {skills}\n\n"

            return response

        # Candidate count queries
        if "how many candidate" in msg or "total candidate" in msg:
            if not candidates:
                return "There are currently no candidates in the system."

            status_counts = {}
            for c in candidates:
                status = c.get('status', 'Unknown')
                status_counts[status] = status_counts.get(status, 0) + 1

            response = f"You have **{len(candidates)} candidates** in the pipeline.\n\n"
            response += "**Breakdown by status:**\n"
            for status, count in status_counts.items():
                response += f"- {status}: {count}\n"

            return response

        # Job queries
        if "how many job" in msg or "active job" in msg or "open position" in msg:
            active_jobs = [j for j in jobs if j.get('status') == 'Active']

            response = f"You have **{len(active_jobs)} active jobs** (total: {len(jobs)}).\n\n"
            if active_jobs:
                response += "**Open positions:**\n"
                for j in active_jobs[:5]:
                    response += f"- {j.get('title', 'Unknown')} ({j.get('department', 'N/A')})\n"

            return response

        # Skills queries
        if "skill" in msg and ("common" in msg or "popular" in msg or "top" in msg):
            if not candidates:
                return "No skill data available. Upload some resumes first!"

            all_skills = []
            for c in candidates:
                all_skills.extend(c.get('skills', []))

            if not all_skills:
                return "No skills have been extracted from resumes yet."

            skill_counts = {}
            for s in all_skills:
                skill_counts[s] = skill_counts.get(s, 0) + 1

            top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:10]

            response = "**Top skills in your talent pool:**\n\n"
            for i, (skill, count) in enumerate(top_skills, 1):
                response += f"{i}. {skill} - {count} candidate(s)\n"

            return response

        # Pipeline/status queries
        if "pipeline" in msg or "status" in msg:
            if not candidates:
                return "The pipeline is empty. Upload resumes to start tracking candidates."

            status_counts = {}
            for c in candidates:
                status = c.get('status', 'Unknown')
                status_counts[status] = status_counts.get(status, 0) + 1

            response = "**Current Pipeline Status:**\n\n"
            stages = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']
            for stage in stages:
                count = status_counts.get(stage, 0)
                bar = "█" * min(count, 10) + "░" * max(0, 10 - count)
                response += f"{stage.ljust(12)} {bar} {count}\n"

            return response

        # Help queries
        if "help" in msg or "what can you do" in msg or "capabilities" in msg:
            return """# 🤖 AI Assistant Capabilities

I'm a powerful AI assistant that can help with **anything**! Here's what I do best:

## 📄 Resume & Candidate Analysis
- **"Find candidates with Python and AWS experience"**
- **"Who knows React and TypeScript?"**
- **"Tell me about [candidate name]"**
- **"Show all stored resumes"**
- **"Compare candidates for the engineering role"**
- **"What skills does [name] have?"**

## 📊 Pipeline & Analytics
- "How many candidates do we have?"
- "What are the top skills in our talent pool?"
- "Show me the pipeline status"
- "Who is in the interview stage?"

## 💼 Jobs & Matching
- "How many active jobs?"
- "Best candidates for [job title]"
- "Match candidates to open positions"

## 💡 General Knowledge
- Ask me **any question** about programming, technology, business, or career advice
- I can explain concepts, solve problems, and provide guidance

**Just ask me anything - I'm here to help!**"""

        # Specific person query
        if query_info.get("specific_person") and VECTOR_STORE_AVAILABLE:
            person_details = self._get_resume_by_name(query_info["specific_person"])
            if person_details and "No resume found" not in person_details:
                return f"Here's what I found:\n{person_details}"

        # Default response - intelligent RAG search
        if VECTOR_STORE_AVAILABLE and query_info.get("needs_resumes"):
            try:
                results = search_resumes(user_message, limit=5)
                if results:
                    response = f"**Found {len(results)} relevant candidates for your query:**\n\n"
                    for i, r in enumerate(results, 1):
                        skills = r.get('skills', [])
                        skills_str = ', '.join(skills[:6]) if isinstance(skills, list) else str(skills)
                        exp = r.get('experience', 0)
                        score = r.get('score', 0)

                        response += f"### {i}. {r.get('name', 'Unknown')} ({score:.0%} match)\n"
                        response += f"- **Experience:** {exp} years\n"
                        response += f"- **Skills:** {skills_str}\n"
                        response += f"- **Email:** {r.get('email', 'N/A')}\n"

                        if r.get('summary'):
                            summary = r['summary'][:150]
                            response += f"- **Summary:** {summary}...\n"
                        response += "\n"

                    response += "\n*Ask me for more details about any specific candidate!*"
                    return response
            except Exception as e:
                print(f"[ERROR] RAG search error: {e}")

        # Greetings
        if any(kw in msg for kw in ["hello", "hi", "hey", "greetings", "good morning", "good afternoon"]):
            return "Hello! 👋 I'm your AI Talent Discovery Assistant. I can help you with:\n\n• **Search resumes** by skills or experience\n• **View all candidates** in the database\n• **Get pipeline insights** and statistics\n• **Answer questions** about recruitment\n\nWhat would you like to know?"

        # Thanks
        if any(kw in msg for kw in ["thank", "thanks", "appreciate"]):
            return "You're welcome! Happy to help with your recruitment needs. Feel free to ask me anything else! 😊"

        # Goodbye
        if any(kw in msg for kw in ["bye", "goodbye", "see you", "exit"]):
            return "Goodbye! Come back anytime you need help with recruitment or candidate insights. 👋"

        # General knowledge - Technology questions
        tech_qa = {
            "what is machine learning": "**Machine Learning** is a subset of AI where systems learn from data without explicit programming. It uses algorithms to find patterns and make predictions.\n\n**Common types:**\n- Supervised Learning (labeled data)\n- Unsupervised Learning (find patterns)\n- Reinforcement Learning (learn from rewards)\n\n**Used in:** Recommendation systems, image recognition, natural language processing, and more!",

            "what is python": "**Python** is a high-level programming language known for:\n\n• **Easy to learn** - Clean, readable syntax\n• **Versatile** - Web dev, data science, AI, automation\n• **Popular libraries** - NumPy, Pandas, Django, Flask, TensorFlow\n• **Great for beginners** yet powerful for experts\n\nWant to find candidates with Python skills? Just ask!",

            "what is react": "**React** is a JavaScript library for building user interfaces:\n\n• **Component-based** - Reusable UI pieces\n• **Virtual DOM** - Fast rendering\n• **Declarative** - Describe what UI should look like\n• **Popular** - Used by Facebook, Instagram, Netflix\n\nLooking for React developers? I can search our candidate database!",

            "what is aws": "**AWS (Amazon Web Services)** is a cloud computing platform offering:\n\n• **Compute** - EC2, Lambda\n• **Storage** - S3, EBS\n• **Databases** - RDS, DynamoDB\n• **AI/ML** - SageMaker, Rekognition\n\nNeed candidates with AWS experience? Let me search!",
        }

        for question, answer in tech_qa.items():
            if question in msg:
                return answer

        # Interview & Career advice
        if "interview" in msg and ("prepare" in msg or "tips" in msg or "advice" in msg):
            return """**Interview Preparation Tips:**\n\n1. **Research the company** - Know their products, culture, mission\n2. **Practice STAR method** - Situation, Task, Action, Result\n3. **Prepare questions** - Show interest and engagement\n4. **Review job description** - Match your experience to requirements\n5. **Technical prep** - Practice coding/technical questions\n6. **Be authentic** - Show your personality and enthusiasm\n\n**Common questions to expect:**\n- "Tell me about yourself"\n- "Why this company?"\n- "Describe a challenge you overcame"\n- Technical/domain-specific questions\n\nGood luck! 🎯"""

        if "star method" in msg:
            return """**STAR Method for Interview Answers:**\n\n**S**ituation - Set the context\n**T**ask - Describe your responsibility\n**A**ction - Explain what you did\n**R**esult - Share the outcome\n\n**Example:**\n*"Tell me about a time you solved a difficult problem"*\n\n• **S:** Our API was failing under high load\n• **T:** I needed to improve performance before launch\n• **A:** Implemented caching and optimized database queries\n• **R:** Reduced response time by 70%, handled 10x traffic\n\nUse this framework for behavioral questions!"""

        # Resume/CV advice
        if "resume" in msg and any(kw in msg for kw in ["improve", "better", "tips", "write", "create"]):
            return """**Resume Writing Tips:**\n\n1. **Keep it concise** - 1-2 pages max\n2. **Quantify achievements** - Use numbers and metrics\n3. **Use action verbs** - Led, Built, Increased, Reduced\n4. **Tailor to job** - Highlight relevant skills\n5. **Include keywords** - Match job description\n6. **Clear formatting** - Easy to read, consistent style\n\n**Structure:**\n- Contact info & professional summary\n- Work experience (reverse chronological)\n- Education & certifications\n- Technical skills\n- Projects (optional)\n\nWant me to analyze a resume? Upload it and I'll extract all the details!"""

        # Career questions
        if "career" in msg or "job search" in msg:
            return """**Career & Job Search Advice:**\n\n**For Job Seekers:**\n• Update LinkedIn profile\n• Network actively\n• Apply strategically (don't spray & pray)\n• Practice interview skills\n• Build portfolio/projects\n\n**For Career Growth:**\n• Learn new skills continuously\n• Seek mentorship\n• Take on challenging projects\n• Build your personal brand\n\n**Hot skills in 2026:**\n- AI/ML, Python, Cloud (AWS/Azure)\n- React, TypeScript, Node.js\n- Data Science, Kubernetes, DevOps\n\nNeed to find talent with these skills? I can search our database!"""

        # Default intelligent response
        return f"""I understand you're asking: **"{user_message}"**\n\nI can help you with:\n\n**📄 Recruitment & Talent:**\n- Find candidates with specific skills\n- View all resumes in the database\n- Check pipeline statistics\n- Get top candidates for roles\n\n**💡 General Questions:**\n- Technology explanations (Python, React, AWS, etc.)\n- Interview preparation & STAR method\n- Resume writing tips\n- Career advice\n\n**Try asking:**\n- "Find candidates with Python"\n- "What are the top skills?"\n- "How do I prepare for an interview?"\n- "Show all resumes"\n\nWhat would you like to know? 😊"""

    def refresh_gemini_status(self):
        """Refresh Gemini availability status"""
        self.gemini_available = self._check_gemini()

    def chat(self, user_message: str) -> str:
        """
        Process user message and return response

        Args:
            user_message: The user's input message

        Returns:
            AI response string
        """
        # Re-check Gemini availability periodically
        if not self.gemini_available:
            self.refresh_gemini_status()

        # Call Gemini API for intelligent responses
        response = self._call_gemini(user_message)

        # Fallback to error message if Gemini fails
        if response is None:
            response = "I apologize, but I'm having trouble connecting to the AI service. Please check the API configuration and try again."

        # Update conversation history
        self.conversation_history.append({"role": "user", "content": user_message})
        self.conversation_history.append({"role": "assistant", "content": response})

        # Limit history size
        if len(self.conversation_history) > 20:
            self.conversation_history = self.conversation_history[-20:]

        return response

    def get_status(self) -> Dict:
        """Get chatbot status information"""
        return {
            "gemini_available": self.gemini_available,
            "model": "gemini-2.5-flash",
            "ai_powered": self.gemini_available,
            "vector_store_available": VECTOR_STORE_AVAILABLE,
            "conversation_length": len(self.conversation_history)
        }

    def clear_history(self):
        """Clear conversation history"""
        self.conversation_history = []


# Singleton instance
chatbot = TalentChatbot()


def chat(message: str, candidates: List[Dict] = None, jobs: List[Dict] = None) -> str:
    """Convenience function for chat"""
    if candidates is not None:
        chatbot.set_context(candidates=candidates)
    if jobs is not None:
        chatbot.set_context(jobs=jobs)
    return chatbot.chat(message)


def set_context(candidates: List[Dict] = None, jobs: List[Dict] = None, mode: str = None):
    """Set chatbot context"""
    chatbot.set_context(candidates, jobs, mode)


def clear_history():
    """Clear conversation history"""
    chatbot.clear_history()


def get_status() -> Dict:
    """Get chatbot status"""
    return chatbot.get_status()


if __name__ == "__main__":
    # Test the chatbot
    test_candidates = [
        {"id": 1, "name": "John Doe", "status": "Interview", "experience": 5, "skills": ["Python", "React", "AWS"]},
        {"id": 2, "name": "Jane Smith", "status": "New", "experience": 3, "skills": ["JavaScript", "Node.js"]},
        {"id": 3, "name": "Bob Wilson", "status": "Screening", "experience": 7, "skills": ["Python", "Docker", "Kubernetes"]},
    ]

    test_jobs = [
        {"id": 1, "title": "Senior Engineer", "department": "Engineering", "status": "Active"},
        {"id": 2, "title": "Product Manager", "department": "Product", "status": "Active"},
    ]

    set_context(candidates=test_candidates, jobs=test_jobs)

    print("Chatbot Test")
    print("-" * 40)

    queries = [
        "How many candidates do we have?",
        "What are the top skills?",
        "Show me the pipeline status",
        "Who are the best candidates?"
    ]

    for q in queries:
        print(f"\nUser: {q}")
        response = chat(q)
        print(f"Bot: {response}")
