import logging

from app.core.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(name="tasks.send_welcome_email", bind=True, max_retries=3, default_retry_delay=60)
def send_welcome_email(self, user_email: str, full_name: str) -> dict:
    """Dispatch a welcome e-mail to a newly registered user.

    Replace the logger call below with your real mail transport
    (e.g. SendGrid, SES, SMTP) when ready.
    """
    try:
        logger.info("Sending welcome email to %s (%s)", user_email, full_name)
        # TODO: integrate mail transport here
        # e.g. send_via_sendgrid(to=user_email, template="welcome", name=full_name)
        return {"status": "sent", "email": user_email}
    except Exception as exc:
        logger.exception("Failed to send welcome email to %s", user_email)
        raise self.retry(exc=exc)
