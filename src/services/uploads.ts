import * as DocumentPicker from 'expo-document-picker';
import {Directory,File,Paths} from 'expo-file-system';
import * as Crypto from 'expo-crypto';
export async function pickUpload(){const r=await DocumentPicker.getDocumentAsync({type:['image/*','video/*','audio/*','application/pdf'],copyToCacheDirectory:true});if(r.canceled)return null;const a=r.assets[0];if((a.size||0)>25*1024*1024)throw Error('Maximum 25 MB');const dir=new Directory(Paths.document,'uploads');dir.create({idempotent:true,intermediates:true});const dest=new File(dir,Crypto.randomUUID()+'-'+a.name.replace(/[^a-zA-Z0-9._-]/g,'_'));new File(a.uri).copy(dest);return dest.uri;}
export async function downloadUpload(uri:string){return new File(uri).blob();}
