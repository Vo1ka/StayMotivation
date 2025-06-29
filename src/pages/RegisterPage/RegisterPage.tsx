import RegisterForm from "../../features/auth/UI/RegisterForm/RegisterForm";
import './RegisterPage.css'


export default function RegisterPage() {
  return (
    <div className="register-page">
      <div className="register-page__container">
        <RegisterForm />
      </div>
    </div>
    )
}