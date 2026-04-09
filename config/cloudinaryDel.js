const cloudinary = require("./cloudinary");
const deleteAllImagesInFolder = async(folderpath)=>{
    const chunkArray=(arr,size=100)=>
        Array.from({length:Math.ceil(arr.length/size)},(_,i)=>
            arr.slice(i*size,i*size+size)
    );
    try{
        let publicIds =[]
        let nextCursor = null;

   do{
    const result = await cloudinary.api.resources({
        type:'upload',
        prefix: `${folderpath}/`,
        max_results:500,
        next_cursor:nextCursor,
    });

    const ids = result.resources.map((res)=>res.public_id);
    publicIds = publicIds.concat(ids);
    nextCursor = result.next_cursor;
    
   }while(nextCursor);

   if(publicIds.length ===0){
    console.log("No images found in the folder..");
    return;
   }

    const chunks = chunkArray(publicIds, 100);

    for (const chunk of chunks) {
     const delResult = await cloudinary.api.delete_resources(chunk, {invalidate:true});
    console.log("Deleted batch:", delResult);
    }

   await cloudinary.api.delete_folder(folderpath);
   console.log(`Folder '${folderpath}' deleted`);
   return true;

} catch(error){
    console.error(error)
    return false
   }

}



const deleteImages=async(public_id)=>{
    try{
    const ids = Array.isArray(public_id) ? public_id : [public_id];

    const result = await cloudinary.api.delete_resources(ids, {invalidate: true});

    return result

    }catch(error){
        console.error("Error deleting images",error)
        throw error
    }

} 

module.exports={
    deleteAllImagesInFolder,
    deleteImages
} ;