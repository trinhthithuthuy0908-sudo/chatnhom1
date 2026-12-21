const B='http://localhost:5173';
const users=[['an.nguyen','An Nguyễn'],['binh.tran','Bình Trần'],['chi.le','Lê Thị Chi'],['dung.pham','Phạm Đức Dũng'],['em.vo','Võ Em']];
for (const [u,d] of users){
  const r=await fetch(B+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json',origin:B},body:JSON.stringify({username:u,password:'Matkhau123',displayName:d})});
  console.log(u,r.status, r.status>=400? await r.text():'');
}
