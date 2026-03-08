//variables globales del formulario
const d= document;
let nameInput = d.querySelector("#productos-select");
let priceInput = d.querySelector("#precio-pro");
let stockInput = d.querySelector("#stock-pro");
let descriptionInput = d.querySelector("#des-pro");
let image = d.querySelector("#imagen-pro");
let btnCreate = d.querySelector(".btn-create"); 
let productUpdate;
let nameUser = d.querySelector('#nombre-usuario');
let btnLogout = d.querySelector('#btnLogout');


//FUNCION para poner el nombre del usuario en el menu
let getUser = () => {
    let user = JSON.parse(localStorage.getItem('userLogin'));
    if (nameUser) nameUser.textContent = `${user.usuario} (${user.rol})`;
};

//evento para el boton del logout
btnLogout.addEventListener('click', ()=>{
    localStorage.removeItem('userLogin');
    location.href = 'login.html';
});

//agregar evento al b oton
btnCreate.addEventListener("click",  () => {
    //alert("producto: " + nameInput.value)
    let dataProduct= getDataPro();
    sendDatPro(dataProduct);

});

//evento al navegador para comprobar si recargo la pagina
d.addEventListener("DOMContentLoaded", () => {  
    getUser();
    productUpdate = JSON.parse(localStorage.getItem("productEdit")); 
    if(productUpdate != null){
        updateDataProduct();
    }    

});

//funcion para validar el formulario y obtener los datos del formulario
let getDataPro = () => {
  //validar formulario
  let product;
  if (nameInput.value && priceInput.value && stockInput.value && descriptionInput.value && image.src) {
    product = {
      nombre: nameInput.value,
      descripcion: descriptionInput.value,
      precio: priceInput.value,
      stock: stockInput.value,
      imagen: image.src
    };
    priceInput.value = "";
    descriptionInput.value = "";
    stockInput.value = "";
    image.src = "https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg";
    console.log(product);
  } else {
    alert("Todos los campos son obligatorios");
  }

  return product;
};


//funcion para recibir los datos y realizar petcion al servidor

let sendDatPro = async (data) => {
  let url = "http://localhost:3000/api/productos/";
  try {
    let respuesta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (respuesta.status === 406)  {
        alert("Los datos enviados no son admitidos");
    }else{
        let mensaje = await respuesta.json();
        alert(mensaje.message);
        //location.href = "listado-pro.html";
        
    }
   
  } catch (error) {
    console.log(error);
  }
};

//funcion para editar el producto
let updateDataProduct = () => {
    //agregar datos a editar en los campos del formulario
    nameInput.value = productUpdate.nombre;
    priceInput.value = productUpdate.precio;
    stockInput.value = productUpdate.stock;
    descriptionInput.value = productUpdate.descripcion;
    image.src = productUpdate.imagen;
    //alternar el boton de crear y editar
    let btnEdit = d.querySelector(".btn-update");
    btnCreate.classList.toggle("d-none");
    btnEdit.classList.toggle("d-none");
    //agregar evento al boton de editar
    btnEdit.addEventListener("click", async () => {
        product = {
            id: productUpdate.id,
            nombre: nameInput.value,
            descripcion: descriptionInput.value,
            precio: priceInput.value,
            stock: stockInput.value,
            imagen: image.src
        }
        //BORRAR INFO DEL LOCALSTORAGE
        localStorage.removeItem("productEdit");
        //enviar los datos del producto a la funcion
        sendUpdateProduct(product);
    });



}
//funcion para realizar la petiicon al servidor
let sendUpdateProduct = async (pro)=>{
    let url = "http://localhost:3000/api/productos/"+productUpdate.id;
  try {
    let respuesta = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(pro),
    });
    if (respuesta.status === 406)  {
        alert("Los datos enviados no son admitidos");
    }else{
        let mensaje = await respuesta.json();
        alert(mensaje.message);
        location.href = "listado-pro.html";
        
    }
   
  } catch (error) {
    console.log(error);
  }

}