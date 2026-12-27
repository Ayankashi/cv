importScripts('prism-core.js');self.onmessage=e=>{try{self.postMessage({data:parseCSV(e.data)})}catch(error){self.postMessage({error:error.message})}};
