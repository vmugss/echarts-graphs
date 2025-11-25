import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Chart from './Chart.jsx'

function App() {

  return (
    <>
      <Chart type={"category"}/>
      <Chart type={"time"}/>
    </>
  )
}

export default App
