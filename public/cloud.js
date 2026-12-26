import {firebaseConfig} from './firebase-config.js';
import {normalize,applyAction,blank} from './core.js';
export async function initCloud(onChange){
 if(!firebaseConfig)return null;
 const root='https://www.gstatic.com/firebasejs/11.10.0/';
 const [{initializeApp},{getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signOut},{getFirestore,doc,getDoc,runTransaction,serverTimestamp,deleteDoc}]=await Promise.all([import(root+'firebase-app.js'),import(root+'firebase-auth.js'),import(root+'firebase-firestore.js')]);
 const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
 onAuthStateChanged(auth,onChange);
 const ref=uid=>doc(db,'players',uid);
 return {login:()=>signInWithPopup(auth,new GoogleAuthProvider()),logout:()=>signOut(auth),async read(uid){if(auth.currentUser?.uid!==uid)throw Error('Account changed');const snap=await getDoc(ref(uid));return snap.exists()?normalize(snap.data()):blank()},async action(uid,action){if(auth.currentUser?.uid!==uid)throw Error('Account changed');return runTransaction(db,async tx=>{if(auth.currentUser?.uid!==uid)throw Error('Account changed');const record=ref(uid),snap=await tx.get(record),next=applyAction(snap.exists()?snap.data():blank(),action);tx.set(record,{...next,updatedAt:serverTimestamp()});return next})},async erase(uid){if(auth.currentUser?.uid!==uid)throw Error('Account changed');await deleteDoc(ref(uid))}};
}
