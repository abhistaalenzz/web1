const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzkvkMTPwdipwBpHqGlNLe7-Tv3d4PAg-tMe_ncN1vBhRK_76_FDG88Uq7XTtctB8c9XQ/exec"

const BIDAN_MAP = {
"Imunisasi": ["Bidan","Asisten Bidan"],
"Cek Gula Darah": ["Bidan","Asisten Bidan"],
"Cek Asam Urat": ["Bidan","Asisten Bidan"],
"Sakit Biasa": ["Bidan"],
"Umum": ["Bidan"]
}

document.addEventListener("DOMContentLoaded", function(){

initForm()
loadRiwayat()

document.getElementById("formPendaftaran").addEventListener("submit", handleSubmit)
document.getElementById("btnReset").addEventListener("click", resetForm)
document.getElementById("tglLahir").addEventListener("change", hitungUmur)
document.getElementById("poli").addEventListener("change", updateBidan)
document.getElementById("btnExport").addEventListener("click", exportCSV)
document.getElementById("btnHapusSemua").addEventListener("click", hapusSemua)

})

function initForm(){

document.getElementById("noReg").value = generateNoReg()

const today = new Date().toISOString().split("T")[0]
document.getElementById("tanggal").value = today

}

function generateNoReg(){

const now = new Date()

const y = now.getFullYear()
const m = String(now.getMonth()+1).padStart(2,"0")
const d = String(now.getDate()).padStart(2,"0")

const rand = Math.floor(Math.random()*1000)

return "REG-"+y+m+d+"-"+rand

}

function hitungUmur(){

const lahir = new Date(document.getElementById("tglLahir").value)
const today = new Date()

let umur = today.getFullYear() - lahir.getFullYear()

const m = today.getMonth() - lahir.getMonth()

if(m < 0 || (m === 0 && today.getDate() < lahir.getDate())){
umur--
}

document.getElementById("umur").value = umur + " tahun"

}

function updateBidan(){

const poli = document.getElementById("poli").value
const select = document.getElementById("bidan")

select.innerHTML = '<option value="">Pilih Bidan</option>'

if(!BIDAN_MAP[poli]) return

BIDAN_MAP[poli].forEach(function(b){

let opt = document.createElement("option")
opt.value = b
opt.textContent = b

select.appendChild(opt)

})

}

function handleSubmit(e){

e.preventDefault()

const data = {
noReg: document.getElementById("noReg").value,
tanggal: document.getElementById("tanggal").value,
nama: document.getElementById("nama").value,
nik: document.getElementById("nik").value,
tglLahir: document.getElementById("tglLahir").value,
umur: document.getElementById("umur").value,
jk: document.getElementById("jk").value,
hp: document.getElementById("hp").value,
alamat: document.getElementById("alamat").value,
poli: document.getElementById("poli").value,
bidan: document.getElementById("bidan").value,
jenis: document.getElementById("jenis").value,
keluhan: document.getElementById("keluhan").value,
jadwal: document.getElementById("jadwal").value
}

simpanLocal(data)
kirimSpreadsheet(data)

loadRiwayat()
showNotif("pendaftaran berhasil")
resetForm()

}

function simpanLocal(data){

let riwayat = JSON.parse(localStorage.getItem("dataPasien") || "[]")

riwayat.unshift(data)

localStorage.setItem("dataPasien", JSON.stringify(riwayat))

}

function kirimSpreadsheet(data){

fetch(SCRIPT_URL,{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body: JSON.stringify(data)
})
.then(res => res.text())
.then(res => console.log("terkirim ke spreadsheet"))
.catch(err => console.log(err))

}

function loadRiwayat(){

let data = JSON.parse(localStorage.getItem("dataPasien") || "[]")

const body = document.getElementById("tableBody")

if(data.length === 0){

body.innerHTML = '<tr><td colspan="8" class="text-center py-6 text-slate-400">belum ada data</td></tr>'
return

}

body.innerHTML = data.map(function(d,i){

return `
<tr class="border-b border-slate-700">
<td class="px-3 py-2">${d.noReg}</td>
<td class="px-3 py-2">${d.nama}</td>
<td class="px-3 py-2">${d.poli}</td>
<td class="px-3 py-2">${d.bidan}</td>
<td class="px-3 py-2">${d.jadwal}</td>
<td class="px-3 py-2">${d.jenis}</td>
<td class="px-3 py-2">${d.tanggal}</td>
<td class="px-3 py-2"><button onclick="hapusData(${i})" class="bg-red-600 px-2 py-1 rounded">hapus</button></td>
</tr>
`

}).join("")

}

function hapusData(i){

let data = JSON.parse(localStorage.getItem("dataPasien") || "[]")

data.splice(i,1)

localStorage.setItem("dataPasien", JSON.stringify(data))

loadRiwayat()

}

function hapusSemua(){

localStorage.removeItem("dataPasien")

loadRiwayat()

}

function exportCSV(){

let data = JSON.parse(localStorage.getItem("dataPasien") || "[]")

if(data.length === 0) return

let csv = "NoReg,Nama,Poli,Bidan,Jadwal,Jenis,Tanggal\n"

data.forEach(d=>{
csv += `${d.noReg},${d.nama},${d.poli},${d.bidan},${d.jadwal},${d.jenis},${d.tanggal}\n`
})

const blob = new Blob([csv],{type:"text/csv"})
const url = URL.createObjectURL(blob)

let a = document.createElement("a")
a.href = url
a.download = "data_pasien.csv"
a.click()

}

function resetForm(){

document.getElementById("formPendaftaran").reset()

initForm()

}

function showNotif(msg){

const notif = document.getElementById("notification")

document.getElementById("notifMessage").textContent = msg

notif.classList.remove("hidden")

setTimeout(()=>{
notif.classList.add("hidden")
},3000)

}