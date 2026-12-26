import { useState } from "react";

const empty = { name: "", mobile: "", idNum: "", password: "", dob: "" };

// IDs already registered, saved in this browser
function savedIds() {
  try {
    return JSON.parse(localStorage.getItem("registeredIds")) || [];
  } catch {
    return [];
  }
}

// Latest date of birth allowed: today minus 16 years (local time)
function latestDob() {
  const t = new Date();
  const mm = String(t.getMonth() + 1).padStart(2, "0");
  const dd = String(t.getDate()).padStart(2, "0");
  return `${t.getFullYear() - 16}-${mm}-${dd}`;
}

const rules = {
  name: (v) =>
    /^[A-Za-z]+( [A-Za-z]+)*$/.test(v.trim()) ? "" : "Enter your name using letters only.",
  mobile: (v) =>
    /^[6-9]\d{9}$/.test(v) ? "" : "Enter a 10-digit mobile number starting with 6 to 9.",
  idNum: (v) => {
    if (!/^\d{8}$/.test(v)) return "ID number must be exactly 8 digits.";
    return savedIds().includes(v) ? "This ID number is already registered." : "";
  },
  password: (v) =>
    /^(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{6,}$/.test(v)
      ? ""
      : "Use at least 6 characters (no spaces) with at least 1 number and 1 special character.",
  dob: (v) => {
    if (!v) return "Select your date of birth.";
    if (v < "1900-01-01") return "Enter a valid date of birth.";
    return v <= latestDob() ? "" : "You must be at least 16 years old to register.";
  },
};

const fields = [
  { key: "name", label: "Name", type: "text", autoComplete: "name" },
  { key: "mobile", label: "Mobile number", type: "tel", inputMode: "numeric", maxLength: 10 },
  { key: "idNum", label: "ID number", type: "text", inputMode: "numeric", maxLength: 8 },
  { key: "password", label: "Password", type: "password", autoComplete: "new-password" },
  { key: "dob", label: "Date of birth", type: "date" },
];

const css = `
.reg { max-width: 380px; margin: 40px auto; padding: 24px; font-family: system-ui, sans-serif;
  background: #fff; color: #1c2430; border: 1px solid #cfd6e0; border-radius: 8px; }
.reg h2 { margin: 0 0 20px; color: #000; font-weight: 700; }
.reg label { display: block; margin-bottom: 4px; font-weight: 600; }
.reg input { width: 100%; box-sizing: border-box; padding: 10px; font-size: 16px;
  border: 1px solid #9aa5b5; border-radius: 6px; background: #fff; color: #1c2430; }
.reg input[aria-invalid="true"] { border-color: #b3261e; }
.reg .row { margin-bottom: 14px; }
.reg .err { color: #b3261e; font-size: 13px; margin: 4px 0 0; }
.reg .pass { position: relative; }
.reg .pass input { padding-right: 46px; }
.reg button.eye { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: auto;
  padding: 4px 8px; background: none; color: #000; }
.reg button { width: 100%; padding: 11px; font-size: 16px; background: #1f4e8c; color: #fff;
  border: 0; border-radius: 6px; cursor: pointer; }
.reg .ok { color: #1b6e3a; font-weight: 600; }
`;

export default function RegistrationForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(key, value) {
    // Block non-digits in number fields
    if (key === "mobile" || key === "idNum") value = value.replace(/\D/g, "");
    setValues((prev) => ({ ...prev, [key]: value }));
    setMessage("");
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: rules[key](value) }));
  }

  function handleRegister() {
    const found = {};
    for (const key in rules) {
      const error = rules[key](values[key]);
      if (error) found[key] = error;
    }
    setErrors(found);
    if (Object.keys(found).length === 0) {
      localStorage.setItem("registeredIds", JSON.stringify([...savedIds(), values.idNum]));
      setMessage(`Registered successfully. Welcome, ${values.name.trim()}!`);
      setValues(empty);
      setShowPassword(false);
    } else {
      setMessage("");
    }
  }

  return (
    <div className="reg">
      <style>{css}</style>
      <h2>Candidate registration</h2>

      {fields.map(({ key, label, ...inputProps }) => (
        <div className="row" key={key}>
          <label htmlFor={key}>{label}</label>
          <div className={key === "password" ? "pass" : undefined}>
            <input
              id={key}
              {...inputProps}
              type={key === "password" && showPassword ? "text" : inputProps.type}
              max={key === "dob" ? latestDob() : undefined}
              value={values[key]}
              aria-invalid={Boolean(errors[key])}
              onChange={(e) => handleChange(key, e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRegister()}
            />
            {key === "password" && (
              <button
                type="button"
                className="eye"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            )}
          </div>
          {errors[key] && <p className="err">{errors[key]}</p>}
        </div>
      ))}

      <button type="button" onClick={handleRegister}>Register</button>
      {message && <p className="ok" role="status">{message}</p>}
    </div>
  );
}