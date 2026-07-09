# SaaS Project Manager

A multi-tenant SaaS project management platform built with a Python backend and a decoupled frontend architecture. The application features robust multi-tenant isolation, automated database migrations, and containerized development support.

---

## Features

*   **Multi-Tenant Architecture:** Securely isolated tenant spaces with robust security contexts to prevent data leakage.
*   **Project Progress Analytics:** Real-time tracking and automated project progress calculation.
*   **Database Management:** Automatic data integrity via cascade deletions and managed migrations.
*   **Testing Suite:** Comprehensive unit and integration test coverage for core multi-tenant functionalities.
*   **Docker Ready:** Simplified local setup using multi-container configuration.

---

## Tech Stack

*   **Backend:** Python (FastAPI/Flask), SQLAlchemy, Alembic (Migrations)
*   **Frontend:** Modern JavaScript/TypeScript Framework (located in `/frontend`)
*   **Database:** PostgreSQL / SQLite (for testing)
*   **Testing:** Pytest
*   **DevOps:** Docker, Docker Compose

---

## Repository Structure

```text
├── alembic/              # Database migration scripts
├── app/                  # Backend application source code
│   ├── core/             # Security, configuration, and multi-tenancy middleware
│   ├── models/           # SQLAlchemy models
│   ├── schemas/          # Pydantic schemas / Data validation
│   └── api/              # API router endpoints
├── frontend/             # Frontend application source code
├── tests/                # Test suite for verifying application logic
├── .env.example          # Template for environment variables
├── alembic.ini           # Configuration for Alembic migrations
├── docker-compose.yml    # Docker services configuration
├── pytest.ini            # Configuration for Pytest
├── requirements.txt      # Python backend dependencies
└── run.py                # Backend application entry point
