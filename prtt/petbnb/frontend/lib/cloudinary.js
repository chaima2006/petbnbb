// Cloudinary upload helper
// Remplace NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME et NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET dans .env.local

export async function uploadToCloudinary(file) {
  const cloudName = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "").trim();
  const uploadPreset = (process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "").trim();
  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary config missing");
  }
  // #region agent log
  fetch('http://127.0.0.1:7469/ingest/e72d639d-030f-4d36-8843-99a9e355a1f3',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'ac05a9'},body:JSON.stringify({sessionId:'ac05a9',runId:'initial',hypothesisId:'H5',location:'frontend/lib/cloudinary.js:uploadToCloudinary:start',message:'cloudinary upload start',data:{hasCloudName:Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME),hasPreset:Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET),cloudName:process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || null,preset:process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || null,fileType:file?.type ?? null,fileSize:file?.size ?? null},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  // #region agent log
  fetch('http://127.0.0.1:7469/ingest/e72d639d-030f-4d36-8843-99a9e355a1f3',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'ac05a9'},body:JSON.stringify({sessionId:'ac05a9',runId:'initial',hypothesisId:'H5',location:'frontend/lib/cloudinary.js:uploadToCloudinary:response',message:'cloudinary upload response received',data:{status:res.status,ok:res.ok},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${data?.error?.message || "Upload failed"} (cloud=${cloudName}, preset=${uploadPreset})`);
  }
  // #region agent log
  fetch('http://127.0.0.1:7469/ingest/e72d639d-030f-4d36-8843-99a9e355a1f3',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'ac05a9'},body:JSON.stringify({sessionId:'ac05a9',runId:'initial',hypothesisId:'H5',location:'frontend/lib/cloudinary.js:uploadToCloudinary:success',message:'cloudinary upload parsed',data:{hasSecureUrl:Boolean(data?.secure_url)},timestamp:Date.now()})}).catch(()=>{});
  // #endregion
  return data.secure_url;
}

export async function uploadMultiple(files) {
  return Promise.all(Array.from(files).map(uploadToCloudinary));
}
