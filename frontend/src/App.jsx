import { useState } from 'react'
import { Home, Ruler, BedDouble, Bath, Layers3, ArrowRight, RotateCcw, Sparkles, ShieldCheck, LoaderCircle } from 'lucide-react'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

const initialForm = {
  house_size: '1500',
  bedrooms: '3',
  bathrooms: '2',
  floors: '1',
}

const fields = [
  { name: 'house_size', label: 'House size', unit: 'sqft', icon: Ruler, min: 1, step: 1, placeholder: 'e.g. 1500' },
  { name: 'bedrooms', label: 'Bedrooms', unit: 'rooms', icon: BedDouble, min: 0, step: 1, placeholder: 'e.g. 3' },
  { name: 'bathrooms', label: 'Bathrooms', unit: 'rooms', icon: Bath, min: 0, step: 0.5, placeholder: 'e.g. 2' },
  { name: 'floors', label: 'Floors', unit: 'levels', icon: Layers3, min: 1, step: 1, placeholder: 'e.g. 1' },
]

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(value)
}

export default function App() {
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (event) => {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setResult(null)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    const payload = {
      house_size: Number(form.house_size),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      floors: Number(form.floors),
    }

    try {
      const response = await fetch(`${API_URL}/api/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const contentType = response.headers.get('content-type') || ''
      const data = contentType.includes('application/json') ? await response.json() : null
      if (!response.ok) {
        const detail = Array.isArray(data?.detail)
          ? data.detail.map((item) => item.msg).join(', ')
          : data?.detail
        throw new Error(detail || 'Unable to get a prediction. Please try again.')
      }
      if (!data) {
        throw new Error('Unexpected response from the prediction API.')
      }
      setResult(data)
    } catch (err) {
      setError(err.message.includes('Failed to fetch')
        ? 'Cannot connect to the prediction API. Please check your connection or try again later.'
        : err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setForm(initialForm)
    setResult(null)
    setError('')
  }

  return (
    <main className="page-shell">
      <nav className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Home size={19} /></span> nest<span className="brand-light">estimate</span></a>
        <span className="model-status"><span className="status-dot" /> ML-powered estimate</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><Sparkles size={14} /> SMART PROPERTY ESTIMATOR</div>
        <h1>Find your home's<br /><span>estimated value.</span></h1>
        <p className="hero-copy">Enter a few details about the property. Our machine learning model will calculate an estimated price in seconds.</p>
      </section>

      <section className="workspace">
        <form className="form-card" onSubmit={submit}>
          <div className="card-heading">
            <div>
              <div className="step-label">PROPERTY DETAILS</div>
              <h2>Tell us about the house</h2>
            </div>
            <div className="home-icon"><Home size={21} /></div>
          </div>

          <div className="fields-grid">
            {fields.map(({ name, label, unit, icon: Icon, min, step, placeholder }) => (
              <label className="field" key={name}>
                <span className="field-label">{label}</span>
                <span className="input-wrap">
                  <Icon className="input-icon" size={18} />
                  <input
                    type="number"
                    name={name}
                    value={form[name]}
                    onChange={update}
                    min={min}
                    step={step}
                    placeholder={placeholder}
                    required
                  />
                  <span className="unit">{unit}</span>
                </span>
              </label>
            ))}
          </div>

          <div className="form-note"><ShieldCheck size={16} /> Your property details are only used to calculate this estimate.</div>
          <div className="actions">
            <button className="reset-btn" type="button" onClick={reset}><RotateCcw size={16} /> Reset</button>
            <button className="predict-btn" type="submit" disabled={loading}>
              {loading ? <><LoaderCircle className="spin" size={17} /> Calculating...</> : <>Estimate price <ArrowRight size={17} /></>}
            </button>
          </div>
          {error && <div className="error-box" role="alert">{error}</div>}
        </form>

        <aside className={`result-card ${result ? 'has-result' : ''}`}>
          <div className="result-top">
            <span className="result-label">YOUR ESTIMATE</span>
            <span className="result-symbol"><Sparkles size={17} /></span>
          </div>
          {result ? (
            <>
              <div className="result-caption">Predicted property price</div>
              <div className="price">{formatINR(result.predicted_price)}</div>
              <div className="result-divider" />
              <div className="summary-title">Your property inputs</div>
              <div className="summary-row"><span>House size</span><strong>{Number(form.house_size).toLocaleString('en-IN')} sqft</strong></div>
              <div className="summary-row"><span>Bedrooms</span><strong>{form.bedrooms}</strong></div>
              <div className="summary-row"><span>Bathrooms</span><strong>{form.bathrooms}</strong></div>
              <div className="summary-row"><span>Floors</span><strong>{form.floors}</strong></div>
              <p className="disclaimer">This is a model-generated estimate, not a formal property valuation or guaranteed market price.</p>
            </>
          ) : (
            <div className="empty-result">
              <div className="empty-illustration"><Home size={34} strokeWidth={1.4} /></div>
              <h3>Your estimate will appear here</h3>
              <p>Fill in the property details and select <b>Estimate price</b> to see the predicted value.</p>
              <div className="mini-line" />
              <span className="powered">POWERED BY YOUR LINEAR REGRESSION MODEL</span>
            </div>
          )}
        </aside>
      </section>

      <footer>
        <span>© 2026 nestestimate</span>
        <span>House Price Prediction · React + FastAPI</span>
      </footer>
    </main>
  )
}
