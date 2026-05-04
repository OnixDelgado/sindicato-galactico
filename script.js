// 1. IMPORTS CORREGIDOS (USANDO CDN PARA NAVEGADOR)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";
// ¡ESTA LÍNEA ES LA QUE TE FALTABA PARA QUE EL FORO FUNCIONE!:
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } 
    from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 2. TU CONFIGURACIÓN REAL
const firebaseConfig = {
  apiKey: "AIzaSyCbvHPGln8Wk_2hyY9b6h6lt_n7yXKlTK4",
  authDomain: "swbf2-sindicato.firebaseapp.com",
  projectId: "swbf2-sindicato",
  storageBucket: "swbf2-sindicato.firebasestorage.app",
  messagingSenderId: "631951175020",
  appId: "1:631951175020:web:9b7cdd79c3e334c2aa1749",
  measurementId: "G-HFF924M35V"
};

// 3. INICIALIZAR LA APP Y LA BASE DE DATOS
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app); // Opcional, pero bien si lo quieres
const db = getFirestore(app);      // ¡CRUCIAL! Sin esto no hay foro

// 4. TODO EL CÓDIGO QUE INTERACTÚA CON EL HTML VA DENTRO DE ESTO
document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // PARTE A: MENÚ Y NAVEGACIÓN (VISUAL)
    // ==========================================
    const menuIcon = document.querySelector('.mobile-menu-icon');
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.navbar a');

    // Menú Móvil
    if(menuIcon) {
        menuIcon.addEventListener('click', () => {
            navbar.classList.toggle('active');
            const icon = menuIcon.querySelector('i');
            if(navbar.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Cerrar menú al tocar enlace
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if(navbar.classList.contains('active')) {
                navbar.classList.remove('active');
                const icon = menuIcon.querySelector('i');
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    });

    // Scroll Suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const headerOffset = 70;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // ==========================================
    // PARTE B: LÓGICA DEL FORO (BASE DE DATOS)
    // ==========================================
    const btnNewTopic = document.getElementById('btn-new-topic');
    const formContainer = document.getElementById('topic-form-container');
    const form = document.getElementById('new-topic-form');
    const postsList = document.getElementById('forum-posts-list');

    // 1. Botón mostrar/ocultar formulario
    if(btnNewTopic){
        btnNewTopic.addEventListener('click', () => {
            const isHidden = (formContainer.style.display === 'none' || formContainer.style.display === '');
            formContainer.style.display = isHidden ? 'block' : 'none';
            btnNewTopic.innerHTML = isHidden ? '<i class="fa-solid fa-minus"></i> Cancelar' : '<i class="fa-solid fa-plus"></i> Nuevo Tema';
        });
    }

    // 2. ENVIAR DATOS (Guardar en Firebase)
    if(form){
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const title = document.getElementById('topic-title').value;
            const author = document.getElementById('topic-author').value;
            const category = document.getElementById('topic-category').value;

            try {
                // Escribe en la colección "forum_posts"
                await addDoc(collection(db, "forum_posts"), {
                    title: title,
                    author: author,
                    category: category,
                    replies: 0,
                    createdAt: serverTimestamp()
                });

                // Éxito: Limpiamos todo
                console.log("¡Tema guardado con éxito!");
                form.reset();
                formContainer.style.display = 'none';
                btnNewTopic.innerHTML = '<i class="fa-solid fa-plus"></i> Nuevo Tema';
                
            } catch (error) {
                console.error("Error al publicar: ", error);
                alert("Error: Mira la consola (F12) para más detalles.");
            }
        });
    }

    // 3. LEER DATOS (Escuchar cambios en tiempo real)
    // Esto se activa solo apenas carga la página
    const q = query(collection(db, "forum_posts"), orderBy("createdAt", "desc"));

    onSnapshot(q, (snapshot) => {
        // Limpiamos la lista visualmente y ponemos el header
        const header = `<div class="forum-header">
                            <span>Tema</span>
                            <span>Usuario</span>
                            <span>Categoría</span>
                        </div>`;
        postsList.innerHTML = header;

        // Pintamos cada post
        snapshot.forEach((doc) => {
            const post = doc.data();
            
            const row = document.createElement('div');
            row.classList.add('forum-row');
            row.innerHTML = `
                <div class="topic">
                    <h4>${post.title}</h4>
                    <span class="tag">${post.category}</span>
                </div>
                <div class="user">${post.author}</div>
                <div class="replies" style="text-align: center;">
                    ${post.replies} <i class="fa-regular fa-comment"></i>
                </div>
            `;
            postsList.appendChild(row);
        });
    });

});