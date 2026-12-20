
from flask import Blueprint, render_template, request, redirect, url_for, session
from email_validator import validate_email, EmailNotValidError

auth_bp = Blueprint("auth", __name__)

# navigation endpoints for profile
@auth_bp.route("/profile")
def profile():

    # check whether the user is logged in; redirect to registration if missing.
    if "user_id" not in session:
        return redirect(url_for("auth.register"))

    user = {"name": "John Doe"}
    return render_template("profile.html", user=user)

# navigation endpoints for registration
@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    
    if request.method == "POST":
        # handle registration form submission
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")
        email = request.form.get("email", "").strip()

        # validate the form data
        if not username or not password or not email or not confirm_password:
            return render_template(
                "register.html",
                error="Username, password, email, and confirmation password are required."
            )
        
        # validate password length
        if len(password) < 12:
            return render_template(
                "register.html",
                error="Password must be at least 12 characters long."
            )
          # checking the username and email's maximum length referring to Alex's EER diagram
        if len(username) > 30:
            return render_template(
                "register.html",
                error="Username cannot exceed 30 characters."
            )
        if len(email) > 254:
            return render_template(
                "register.html",
                error="Email cannot exceed 254 characters."
            )
        # validating the email format using the email_validator library
        try:
            valid_email = validate_email(email, check_deliverability=False)
            email = valid_email.normalized
        except EmailNotValidError:
            return render_template(
                "register.html",
                error="Invalid email address"
            )
        # checking the password's maximum length
        if len(password) > 64:
            return render_template(
                "register.html",
                error="Password cannot exceed 64 characters."
            )
        # validate if password and confirm_password match
        if password != confirm_password:
            return render_template(
                "register.html",
                error="Passwords do not match."
            )
      
        
        return redirect(url_for("auth.profile")) # it's a placeholder for successful registration
    return render_template("register.html")