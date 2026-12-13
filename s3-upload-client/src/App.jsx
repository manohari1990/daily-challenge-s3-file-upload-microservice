import { useState } from 'react'
import './App.css'

const uploadFileIntoS3 = async (presignedUrl, fileObj) => {
  const formData = new FormData()
  formData.append('file', fileObj)
  try{
    const uploadStatus = await fetch(presignedUrl.uploadUrl, {
      method: "PUT",
      headers: {
        'Content-Type': 'application/json'
      },
      body: formData
    })
    if (!uploadStatus.ok){
      throw new Error("File Upload failed into S3")
    }
    return uploadStatus.status
    
  }catch(e){
    console.log("Error: ", e)
    throw new Error("Upload Failed")
  }
}

function App() {
  const [file, setFile] = useState()
  const [load, setLoad] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('')

  const handleFileUpload = (e) => {
    const selectedFile = e.target.files[0]
    if (!selectedFile) return;
    setFile(selectedFile)
  }

  const uploadFile = async () => {
    setLoad(true)
    try {
      const uploadInfo = await fetch(
        "https://m0a6ggh9md.execute-api.ap-south-1.amazonaws.com/Prod/generate-upload-url",
        {
          method: "POST",
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 'fileName': file.name, 'contentType': file.type })
        }
      )
      if (!uploadInfo.ok) throw new Error("File upload issue!")
      const preSignedUrl = await uploadInfo.json()
      if (preSignedUrl) {
        const response = uploadFileIntoS3(preSignedUrl, file)
        if(response == 200) setUploadStatus('yes') 
        else setUploadStatus('failed')
      }      
    } catch (e) {
      setUploadStatus('failed')
      console.error('Error:', e);
      setStatus('Upload failed.');
    }finally{
      setLoad(false)
    }
  }

  return (
    <>

      <section id="center">
        <h2>Upload File to S3</h2>
        <form >
          <input type='file' onChange={handleFileUpload} />
          <div>{file && <p>Selected File: {file.name}</p>}</div><br/>
          <button
            disabled={!file || load}
            onClick={uploadFile}
          >{load ? "Uploading.." : "Upload"}</button>
        </form>
        {uploadStatus == 'yes' ? "File Uploaded Successfully!" : uploadStatus == 'failed' && "File Upload Failed"}

        <div>{load && "Loading...."}</div>
      </section>
       
    </>
  )
}

export default App
