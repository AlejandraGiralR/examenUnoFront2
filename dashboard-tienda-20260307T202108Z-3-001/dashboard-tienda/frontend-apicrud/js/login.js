//variables globales del formulario de login
const d = document;
userInput = d.querySelector("#usuarioForm");
passInput = d.querySelector("#contraForm");
btnLogin = d.querySelector(".btnLogin");

///Evento al boton del formulario
btnLogin.addEventListener("click", () => {
  // alert("Escribio: "+userInput.value
  let dataForm = getData();
  sendData(dataForm);
});

//funcion para validar formulario
//obtener datos del formulario
let getData = () => {
  //validar formulario
  let user;
  if (userInput.value && passInput.value) {
    user = {
      usuario: userInput.value,
      contrasena: passInput.value,
    };
    userInput.value = "";
    passInput.value = "";
  } else {
    alert("El usuario y la contraseña son obligatorios");
  }
  console.log(user);
  return user;
};

//funcion para recibir los datos y realizar petcion al servidor

let sendData = async (data) => {
  let url = "http://localhost:3000/api/login";
  try {
    let respuesta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (respuesta.status === 401)  {
        alert("El usuario o contraseña son incorrectos");
    }else{
        let userLogin = await respuesta.json();
        alert("Bienvenido " + userLogin.usuario); 
        //guardar datos en localStorage
        localStorage.setItem("userLogin", JSON.stringify(userLogin) );
        window.location.href = "index.html"; // Redirige a index.html después del login exitoso
    }
   
  } catch (error) {
    console.log(error);
  }
};
