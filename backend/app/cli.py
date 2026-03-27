import typer
import getpass
from app.database import SessionLocal
from app.models.user import User, UserRole
from passlib.context import CryptContext

cli = typer.Typer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

@cli.command()
def createsuperuser():
    """Create an admin user interactively."""
    typer.echo("Creating superuser...\n")

    email    = typer.prompt("Email")
    name     = typer.prompt("Full name")
    password = typer.prompt("Password", hide_input=True, confirmation_prompt=True)

    if len(password) < 8:
        typer.echo("❌ Password must be at least 8 characters.")
        raise typer.Exit(1)

    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == email).first():
            typer.echo(f"❌ A user with email '{email}' already exists.")
            raise typer.Exit(1)

        user = User(
            email=email,
            full_name=name,
            hashed_password=pwd_context.hash(password),
            role=UserRole.admin,
        )
        db.add(user)
        db.commit()
        typer.echo(f"\n✅ Superuser '{email}' created successfully.")
    finally:
        db.close()

if __name__ == "__main__":
    cli()