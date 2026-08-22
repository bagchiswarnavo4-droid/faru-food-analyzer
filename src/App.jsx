import { useEffect, useMemo, useRef, useState } from 'react'
import { Apple, Bell, Camera, Check, ChevronRight, CircleHelp, Coffee, Droplets, Flame, Leaf, Plus, RotateCcw, Search, Settings2, Sparkles, Utensils, X } from 'lucide-react'
import './App.css'

const meals = [
  { id: 1, type: 'Breakfast', time: '8:15 AM', timestamp: new Date().toISOString(), name: 'Greek yogurt bowl', detail: 'Yogurt, blueberries, almond butter', calories: 382, protein: 24, color: 'peach', icon: Coffee, iconName: 'Coffee' },
  { id: 2, type: 'Lunch', time: '12:40 PM', timestamp: new Date().toISOString(), name: 'Herby chicken salad', detail: 'Chicken, greens, quinoa, lemon', calories: 546, protein: 42, color: 'mint', icon: Leaf, iconName: 'Leaf' },
  { id: 3, type: 'Snack', time: '3:20 PM', timestamp: new Date().toISOString(), name: 'Apple & cheddar', detail: 'Honeycrisp apple, aged cheddar', calories: 214, protein: 9, color: 'yellow', icon: Apple, iconName: 'Apple' },
]
const STORAGE_KEY = 'platewise-meals-v1'
const TODAY = new Date().toDateString()
const ICONS = { Apple, Coffee, Leaf, Utensils, Camera }
const GOAL_PERSONAS = ['Keto', 'Muscle Gain', 'Diabetic Care', 'Weight Loss']

const getStoredMeals = () => {
  try {
    const savedMeals = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return Array.isArray(savedMeals) && savedMeals.length > 0 ? savedMeals.map((meal) => ({ ...meal, icon: ICONS[meal.iconName] || Utensils })) : meals
  } catch {
    return meals
  }
}
const foodOptions = [
  { name: 'Avocado toast', detail: 'Sourdough, avocado, egg', calories: 420, protein: 18 },
  { name: 'Salmon rice bowl', detail: 'Salmon, rice, cucumber, sesame', calories: 610, protein: 36 },
  { name: 'Berry smoothie', detail: 'Berries, banana, oat milk', calories: 290, protein: 8 },
]

function App() {
  const [activeNav, setActiveNav] = useState('Today')
  const [showMealPicker, setShowMealPicker] = useState(false)
  const [query, setQuery] = useState('')
  const [loggedMeals, setLoggedMeals] = useState(getStoredMeals)
  const [water, setWater] = useState(5)
  const [goalPersona, setGoalPersona] = useState('Weight Loss')
  const [analysis, setAnalysis] = useState(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [capturedImage, setCapturedImage] = useState('')
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const filteredFoods = useMemo(() => foodOptions.filter((food) => food.name.toLowerCase().includes(query.toLowerCase())), [query])
  useEffect(() => {
    const serializableMeals = loggedMeals.map((meal) => {
      const serializableMeal = { ...meal, iconName: meal.iconName || 'Utensils' }
      delete serializableMeal.icon
      return serializableMeal
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializableMeals))
  }, [loggedMeals])

  const todaysMeals = loggedMeals.filter((meal) => meal.timestamp && new Date(meal.timestamp).toDateString() === TODAY)
  const calories = todaysMeals.reduce((sum, meal) => sum + meal.calories, 0)
  const protein = todaysMeals.reduce((sum, meal) => sum + meal.protein, 0)
  const addMeal = (food) => {
    setLoggedMeals([...loggedMeals, { ...food, id: Math.max(...loggedMeals.map((meal) => meal.id)) + 1, type: 'Added meal', time: 'Just now', timestamp: new Date().toISOString(), color: 'lavender', icon: Utensils, iconName: 'Utensils' }])
    setShowMealPicker(false)
    setQuery('')
  }

  const analyzePhoto = async () => {
    setAnalysisLoading(true)
    setAnalysisError('')
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageDataUrl: capturedImage, persona: goalPersona }) })
      if (!response.ok) throw new Error('Analysis service unavailable')
      setAnalysis(await response.json())
    } catch (error) {
      setAnalysisError(error.message)
    } finally {
      setAnalysisLoading(false)
    }
  }

  useEffect(() => {
    if (!showCamera) return undefined
    let cancelled = false
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera capture is not supported in this browser.')
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
      } catch {
        setCameraError('Camera access was blocked. Check your browser permission and try again.')
      }
    }
    startCamera()
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [showCamera])

  const capturePhoto = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !video.videoWidth) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    setCapturedImage(canvas.toDataURL('image/jpeg', 0.88))
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }

  const closeCamera = () => {
    setShowCamera(false)
    setCapturedImage('')
    setCameraError('')
  }

  const saveCapturedPhoto = () => {
    if (!capturedImage) return
    setLoggedMeals([...loggedMeals, { id: Math.max(...loggedMeals.map((meal) => meal.id)) + 1, type: 'Photo log', time: 'Just now', timestamp: new Date().toISOString(), name: analysis?.foodName || 'Meal photo', detail: analysis ? `${goalPersona} analysis complete` : 'Captured from your camera', calories: analysis?.calories || 0, protein: analysis?.protein || 0, color: 'lavender', icon: Camera, iconName: 'Camera', photo: capturedImage }])
    closeCamera()
    setShowMealPicker(false)
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Leaf size={18} /></span><span>platewise</span></div>
        <div className="profile"><div className="profile-avatar">AM</div><div><strong>Alex Morgan</strong><span>Personal plan</span></div><ChevronRight size={16} /></div>
        <nav>{['Today', 'Food log', 'Insights', 'Goals'].map((item) => <button key={item} className={activeNav === item ? 'active' : ''} onClick={() => setActiveNav(item)}>{item === 'Today' && <Sparkles size={17} />}{item === 'Food log' && <Utensils size={17} />}{item === 'Insights' && <Flame size={17} />}{item === 'Goals' && <Check size={17} />}{item}<span className="nav-dot" /></button>)}</nav>
        <div className="sidebar-bottom"><button className="quiet-button"><Settings2 size={17} /> Settings</button><button className="quiet-button"><CircleHelp size={17} /> Help center</button><div className="upgrade"><Sparkles size={18} /><strong>Get sharper insights</strong><span>See patterns in your eating habits.</span><button>Explore Plus <ChevronRight size={14} /></button></div></div>
      </aside>
      <section className="content">
        <header className="topbar"><div><p className="eyebrow">WEDNESDAY, JUNE 12, 2024</p><h1>Good morning, Alex <span>✦</span></h1></div><div className="top-actions"><label className="persona-select"><span>GOAL</span><select value={goalPersona} onChange={(event) => setGoalPersona(event.target.value)}>{GOAL_PERSONAS.map((persona) => <option key={persona}>{persona}</option>)}</select></label><button className="icon-button"><Bell size={19} /></button><div className="mini-avatar">AM</div></div></header>
        <div className="mobile-tabs">{['Today', 'Food log', 'Insights'].map((item) => <button key={item} className={activeNav === item ? 'active' : ''} onClick={() => setActiveNav(item)}>{item}</button>)}</div>
        <div className="dashboard-grid">
          <section className="hero-card"><div className="hero-copy"><span className="label">YOUR DAILY BALANCE</span><h2>A nourishing day<br />starts <em>here.</em></h2><p>You are building a steady rhythm. Keep listening to what your body needs.</p><button className="outline-button" onClick={() => setShowMealPicker(true)}>Log a meal <Plus size={16} /></button></div><div className="orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core"><Leaf size={31} /><span>72</span><small>balance</small></div></div></section>
          <section className="metric-card calorie-card"><div className="card-heading"><span>Calories</span><Flame size={18} /></div><strong>{calories.toLocaleString()} <small>/ 2,100 kcal</small></strong><div className="progress"><span style={{ width: `${Math.min(calories / 21, 100)}%` }} /></div><p><span className="good">●</span> {2100 - calories} kcal remaining</p></section>
          <section className="metric-card protein-card"><div className="card-heading"><span>Protein</span><span className="metric-icon">P</span></div><strong>{protein} <small>/ 120 g</small></strong><div className="progress"><span style={{ width: `${Math.min(protein / 1.2, 100)}%` }} /></div><p><span className="good">●</span> {120 - protein} g to go</p></section>
          <section className="metric-card water-card"><div className="card-heading"><span>Hydration</span><Droplets size={18} /></div><strong>{water} <small>/ 8 glasses</small></strong><div className="water-dots">{Array.from({ length: 8 }, (_, index) => <button aria-label={`Water glass ${index + 1}`} key={index} className={index < water ? 'filled' : ''} onClick={() => setWater(index + 1)}><Droplets size={13} /></button>)}</div><p><span className="good">●</span> {8 - water} glasses left</p></section>
        </div>
        <section className="daily-total"><div><span className="eyebrow">DAILY MACRO TRACKER</span><h2>Total Calories Today: {calories.toLocaleString()} <small>/ 2,100 kcal</small></h2></div><span className="daily-total-percent">{Math.round(Math.min(calories / 21, 100))}%</span><div className="daily-total-bar"><span style={{ width: `${Math.min(calories / 21, 100)}%` }} /></div></section>
        <section className="section-block"><div className="section-title-row"><div><span className="eyebrow">YOUR DAY</span><h2>Meals & nourishment</h2></div><button className="text-button" onClick={() => setShowMealPicker(true)}>View food log <ChevronRight size={16} /></button></div><div className="meal-list">{loggedMeals.map((meal) => { const Icon = meal.icon; return <article className="meal-row" key={meal.id}>{meal.photo ? <img className="meal-photo" src={meal.photo} alt="Captured meal" /> : <div className={`meal-icon ${meal.color}`}><Icon size={21} /></div>}<div className="meal-info"><div><span className="meal-type">{meal.type}</span><span className="meal-time">{meal.time}</span></div><strong>{meal.name}</strong><p>{meal.detail}</p></div><div className="meal-numbers"><strong>{meal.calories}</strong><span>kcal</span><small>{meal.protein}g protein</small></div><button className="more-button" aria-label={`Open ${meal.name}`}><ChevronRight size={18} /></button></article> })}</div><button className="add-row" onClick={() => setShowMealPicker(true)}><span><Plus size={17} /></span> Add another meal</button></section>
        <section className="insight-banner"><div className="insight-icon"><Sparkles size={22} /></div><div><span className="eyebrow">A LITTLE INSIGHT</span><h3>Fiber is having a good day</h3><p>You are already at 68% of your daily fiber goal. Add a handful of seeds at dinner to round it out.</p></div><button className="text-button">See insights <ChevronRight size={16} /></button></section>
      </section>
      {showMealPicker && <div className="modal-backdrop" onClick={() => setShowMealPicker(false)}><div className="meal-modal" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><span className="eyebrow">QUICK ADD</span><h2>What did you eat?</h2></div><button className="icon-button" onClick={() => setShowMealPicker(false)}><X size={19} /></button></div><button className="camera-launch" onClick={() => { setShowCamera(true); setCameraError('') }}><span><Camera size={18} /></span><div><strong>Take a photo of your meal</strong><small>Use your camera for a visual food log</small></div><ChevronRight size={17} /></button><label className="search-input"><Search size={17} /><input autoFocus placeholder="Search foods..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><div className="food-options">{filteredFoods.map((food) => <button key={food.name} className="food-option" onClick={() => addMeal(food)}><span className="food-bowl"><Utensils size={18} /></span><span><strong>{food.name}</strong><small>{food.detail}</small></span><b>{food.calories} kcal</b></button>)}{filteredFoods.length === 0 && <p className="empty">No foods found. Try another search.</p>}</div></div></div>}
      {showCamera && <div className="modal-backdrop camera-backdrop" onClick={closeCamera}><div className="camera-modal" onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><span className="eyebrow">LIVE CAPTURE</span><h2>{capturedImage ? 'Meal photo ready' : 'Frame your meal'}</h2></div><button className="icon-button" onClick={closeCamera}><X size={19} /></button></div>{capturedImage ? <><img className="captured-image" src={capturedImage} alt="Captured meal preview" /><p className="persona-note">Analysis will be tailored for <strong>{goalPersona}</strong>.</p>{analysis && <div className="analysis-result"><strong>{analysis.foodName}</strong><span>Health score: {analysis.healthScore}/100</span>{analysis.redFlags?.length > 0 && <small>Red flags: {analysis.redFlags.join(', ')}</small>}</div>}{analysisError && <p className="analysis-error">{analysisError}</p>}<div className="camera-actions"><button className="camera-secondary" onClick={() => { setCapturedImage(''); setAnalysis(null); setShowCamera(false); setTimeout(() => setShowCamera(true), 0) }}><RotateCcw size={16} /> Retake</button><button className="camera-secondary" onClick={analyzePhoto} disabled={analysisLoading}>{analysisLoading ? 'Analyzing...' : 'Analyze meal'}</button><button className="camera-primary" onClick={saveCapturedPhoto}><Check size={16} /> Save photo</button></div></> : <><div className="camera-view"><video ref={videoRef} autoPlay playsInline muted /><div className="camera-frame" />{cameraError && <div className="camera-error"><Camera size={22} /><strong>Camera unavailable</strong><span>{cameraError}</span></div>}</div><canvas ref={canvasRef} className="camera-canvas" /><div className="camera-footer"><span>Place your meal inside the frame</span><button className="shutter-button" aria-label="Capture meal photo" onClick={capturePhoto}><Camera size={22} /></button></div></>}</div></div>}
    </main>
  )
}
export default App
