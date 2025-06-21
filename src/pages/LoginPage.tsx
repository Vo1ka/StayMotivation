import LoginForm from "../features/auth/UI/LoginForm";
import './loginpage.css'

export default function LoginPage() {
  return (
    <div className="login-page">
      <div className="login-page__container">
        <LoginForm />
      </div>
    </div>
    )
}