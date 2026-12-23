import { useState, useCallback, useEffect } from 'react'
import './App.css'

function App() {
  const [copied, setCopied] = useState(false)
  const [length, setLength] = useState(8)
  const [numberAllowed, setNumberAllowed] = useState(false)
  const [charAllowed, setCharAllowed] = useState(false);
  const [password, setPassword] = useState("")

  const copyPassword = () => {
    navigator.clipboard.writeText(password)
    .then(()=>{
      setCopied(true)
      setTimeout(()=>{
        setCopied(false)
      },1000)
    })
  }

  const passwordGenerator = useCallback(()=>{
    let pass = "";
    let str = "ABCDEFGHIGKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    if(numberAllowed) str += "0123456789"
    if(charAllowed) str += "~!@#$%^&*()_-+=[]{}`"

    for(let i=1; i <= length; i++){
      let char = Math.floor(Math.random() * str.length + 1 )
      pass += str.charAt(char)
    }

    setPassword(pass)
  }, [length, numberAllowed, charAllowed, setPassword]) 

  useEffect(()=>{
    passwordGenerator()
  },[length, numberAllowed, charAllowed, passwordGenerator])
  return (
    <>
      <div className='w-full max-w-md mx-auto shadow-md rounded-lg px-4 py-4 my-55 text-orange-500 bg-gray-800'>
        <h1 className='text-2xl text-center text-white py-4'>Password Generator</h1>
        <div className='flex shadow-amber-300 rounded-lg overflow-hidden mb-4'>
          <input type="text" value={password} readOnly className='outline-none w-full py-1 px-3 bg-gray-300' placeholder='Password' />
          <button className='outline-none bg-orange-500 text-white px-3 py-0.5 shrink-0 cursor-pointer delay-200' onClick={copyPassword}>{copied ? "Copied!" : "Copy"}</button>
        </div>
        <div className='flex text-sm gap-x-4'>
          <div className='flex items-center gap-x-1'>
            <input type='range' min={6} max={100} value={length} className='cursor-pointer' onChange={(e)=>setLength(e.target.value)} />
            <label>Length: {length}</label>
          </div>
          <div className='flex items-center gap-x-1'>
            <input type='checkbox' defaultChecked={numberAllowed} id='numberInput' onChange={()=>setNumberAllowed((prev) => !prev)} />
            <label>Numbers</label>
          </div>
          <div className='flex items-center gap-x-1'>
            <input type='checkbox' defaultChecked={charAllowed} id='charInput' onChange={()=>setCharAllowed((prev) => !prev)} />
            <label>Characters</label>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
