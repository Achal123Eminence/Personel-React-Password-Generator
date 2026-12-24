import { useState, useCallback, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  SlidersHorizontal,
  CaseUpper,
  CaseLower,
  Hash,
  Asterisk,
  ScanLine,
  LockKeyhole,
} from "lucide-react";
import "./App.css";

const CATEGORIES = [
  {
    id: "uppercase",
    label: "Uppercase",
    example: "A–Z",
    chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    icon: CaseUpper,
  },
  {
    id: "lowercase",
    label: "Lowercase",
    example: "a–z",
    chars: "abcdefghijklmnopqrstuvwxyz",
    icon: CaseLower,
  },
  {
    id: "numbers",
    label: "Numbers",
    example: "0–9",
    chars: "0123456789",
    icon: Hash,
  },
  {
    id: "symbols",
    label: "Symbols",
    example: "!@#$",
    chars: "!@#$%^&*()_+-=[]{};:,.?~",
    icon: Asterisk,
  },
];

const AMBIGUOUS = /[O0Il1|]/g;

// Uniform random integer in [0, max).
function secureRandom(max) {
  const range = 0x100000000;
  const limit = range - (range % max);
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % max;
}

function generatePassword(length, groups) {
  const pool = groups.join("");

  // Include at least one character from each selected group.
  const result = groups.map(
    (group) => group[secureRandom(group.length)]
  );

  while (result.length < length) {
    result.push(pool[secureRandom(pool.length)]);
  }

  // Fisher–Yates shuffle using secure randomness.
  for (let i = result.length - 1; i > 0; i--) {
    const j = secureRandom(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result.join("");
}

function getStrength(bits) {
  if (bits < 40) return { label: "Weak", level: 1 };
  if (bits < 60) return { label: "Fair", level: 2 };
  if (bits < 80) return { label: "Strong", level: 3 };
  return { label: "Very strong", level: 4 };
}

function App() {
  const [length, setLength] = useState(20);
  const [enabled, setEnabled] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const copyTimer = useRef(null);

  const selectedGroups = CATEGORIES
    .filter((category) => enabled[category.id])
    .map((category) =>
      excludeSimilar
        ? category.chars.replace(AMBIGUOUS, "")
        : category.chars
    );

  const poolSize = selectedGroups.join("").length;
  const bits = poolSize > 1
    ? Math.floor(length * Math.log2(poolSize))
    : 0;

  const strength = getStrength(bits);

  const regenerate = useCallback(() => {
    const groups = CATEGORIES
      .filter((category) => enabled[category.id])
      .map((category) =>
        excludeSimilar
          ? category.chars.replace(AMBIGUOUS, "")
          : category.chars
      );

    setCopied(false);
    setError("");
    clearTimeout(copyTimer.current);

    if (!groups.length) {
      setPassword("");
      return;
    }

    try {
      setPassword(generatePassword(length, groups));
    } catch {
      setPassword("");
      setError("Secure generation requires a supported browser and secure context.");
    }
  }, [length, enabled, excludeSimilar]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  useEffect(() => {
    return () => clearTimeout(copyTimer.current);
  }, []);

  const toggleCategory = (id) => {
    setEnabled((prev) => {
      const count = Object.values(prev).filter(Boolean).length;

      // Always keep at least one category selected.
      if (prev[id] && count === 1) return prev;

      return { ...prev, [id]: !prev[id] };
    });
  };

  const copyPassword = async () => {
    if (!password) return;

    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setError("");
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Clipboard unavailable. Select the password and copy it manually.");
      setVisible(true);
    }
  };

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <div className="generator">
        <header className="brand">
          <div className="brand-icon">
            <ShieldCheck size={30} strokeWidth={1.8} />
          </div>
          <div>
            <h1>Secure ME</h1>
            <p>Secure password generator</p>
          </div>
        </header>

        <section className="panel output-panel">
          <div className="section-heading">
            <span className="eyebrow">Generated password</span>
            <button
              className="icon-button"
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <Eye size={19} /> : <EyeOff size={19} />}
            </button>
          </div>

          <input
            className="password-output"
            aria-label="Generated password"
            type={visible ? "text" : "password"}
            value={password}
            readOnly
            spellCheck={false}
            onFocus={(e) => e.target.select()}
          />

          <div className={`strength strength-${strength.level}`}>
            <div className="strength-label">
              <span>
                <ShieldCheck size={16} />
                {strength.label}
              </span>
              <small>{password.length} characters</small>
            </div>
            <div className="strength-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className={n <= strength.level ? "filled" : ""}
                />
              ))}
            </div>
          </div>

          <div className="actions">
            <button
              className="primary-button"
              type="button"
              disabled={!password}
              onClick={copyPassword}
            >
              {copied ? <Check size={19} /> : <Copy size={19} />}
              {copied ? "Copied!" : "Copy password"}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={regenerate}
            >
              <RefreshCw size={18} />
              Generate
            </button>
          </div>

          {error && <p className="error" role="alert">{error}</p>}
        </section>

        <section className="panel settings-panel">
          <div className="settings-title">
            <SlidersHorizontal size={20} />
            <h2>Password settings</h2>
          </div>

          <div className="length-heading">
            <label htmlFor="length">Password length</label>
            <output htmlFor="length" className="length-value">
              {length}
            </output>
          </div>

          <input
            id="length"
            className="range"
            type="range"
            min="8"
            max="64"
            value={length}
            style={{ "--progress": `${((length - 8) / 56) * 100}%` }}
            onChange={(e) => setLength(Number(e.target.value))}
          />

          <div className="range-labels">
            <span>8</span>
            <span>64</span>
          </div>

          <div className="divider" />

          <p className="eyebrow">Character types</p>

          <div className="category-list">
            {CATEGORIES.map(({ id, label, example, icon: Icon }) => (
              <div className="category-row" key={id}>
                <div className="category-info">
                  <div className="category-icon">
                    <Icon size={19} />
                  </div>
                  <div>
                    <div className="category-name">{label}</div>
                    <div className="category-example">{example}</div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label={label}
                  aria-checked={enabled[id]}
                  className={`switch ${enabled[id] ? "on" : ""}`}
                  onClick={() => toggleCategory(id)}
                >
                  <span />
                </button>
              </div>
            ))}
          </div>

          <div className="divider" />

          <div className="category-row">
            <div className="category-info">
              <div className="category-icon">
                <ScanLine size={19} />
              </div>
              <div>
                <div className="category-name">Exclude similar</div>
                <div className="category-example">O, 0, I, l, 1</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Exclude similar characters"
              aria-checked={excludeSimilar}
              className={`switch ${excludeSimilar ? "on" : ""}`}
              onClick={() => setExcludeSimilar(!excludeSimilar)}
            >
              <span />
            </button>
          </div>
        </section>

        <footer className="privacy">
          <LockKeyhole size={14} />
          Generated locally · No password storage
        </footer>
      </div>
    </main>
  );
}

export default App;