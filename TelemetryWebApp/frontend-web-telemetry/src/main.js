import './index.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

const router = createRouter({
    history: createWebHistory(),
    routes: [
        // Set your new master dashboard as the home route ('/')
        { path: '/',            component: () => import('./views/MainDashboard.vue') },
        // You can keep or update your other tabs as sub-routes if needed:
        { path: '/powertrain',  component: () => import('./views/Powertrain.vue') },
        { path: '/suspension',  component: () => import('./views/Aero.vue') },
        { path: '/driver-inputs', component: () => import('./views/DriverInputs.vue') },
    ],
})

app.use(pinia)
app.use(router)
app.mount('#app')