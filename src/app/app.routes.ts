import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { Login } from './pages/login/login';
import { Lugares } from './pages/lugares/lugares';
import { Nosotros } from './pages/nosotros/nosotros';
import { PerfilArrendador } from './pages/perfil-arrendador/perfil-arrendador';
import { EditarPerfilArrendador } from './pages/editar-perfil-arrendador/editar-perfil-arrendador';
import { PerfilRoomie } from './pages/perfil-roomie/perfil-roomie';
import { Propiedad } from './pages/propiedad/propiedad';
import { Signup } from './pages/signup/signup';
import { Ayuda } from './pages/ayuda/ayuda';
import { Arrendadores } from './pages/arrendadores/arrendadores';
import { Roomies } from './pages/roomies/roomies';
import { ReviewsComponent } from './pages/reviews/reviews';
import { DetalleRoomie } from './pages/detalle-roomie/detalle-roomie';
import { DetalleArrendador } from './pages/detalle-arrendador/detalle-arrendador';
import { DetallePropiedadComponent } from './pages/detalle-propiedad/detalle-propiedad.component';
import { MisSolicitudesPageComponent } from './pages/mis-solicitudes/mis-solicitudes.page';
import { HacerReviewComponent } from './pages/hacer-review/hacer-review.component';
import { AppComponent } from './app';
export const routes: Routes = [
    {
        path:'home',
        component: HomeComponent
    },
    {
        path:'busqueda',
        component: Roomies
    },
    {
        path:'arrendadores',
        component: Arrendadores
    },
    {
        path:'roomies',
        component: Roomies
    },
    {
        path:'login',
        component: Login
    },
    {
        path:'lugares',
        component: Lugares
    },
    {
        path:'nosotros',
        component: Nosotros
    },
    {
        path:'perfilArrendador',
        component: PerfilArrendador
    },
    {
        path:'editar-perfil-arrendador',
        component: EditarPerfilArrendador
    },
    {
        path:'perfil-arrendador/:username',
        component: PerfilArrendador
    },
    {
        path:'perfilRoomie',
        component:PerfilRoomie
    },
    {
        path:'perfil-roomie/:id',
        component:PerfilRoomie
    },
    {
        path:'detalle-roomie/:id',
        component: DetalleRoomie
    },
    {
        path:'detalle-arrendador/:id',
        component: DetalleArrendador
    },
    {
        path: 'propiedad/:id',
        component: DetallePropiedadComponent
    },
    {
        path:'propiedad',
        component: Propiedad
    },
    {
        path:'signup',
        component: Signup
    },
    {
        path:'ayuda',
        component: Ayuda
    },
    {
        path:'reviews',
        component: ReviewsComponent
    },
    {
        path:'mis-solicitudes',
        component: MisSolicitudesPageComponent
    },
    {
        path:'hacer-review',
        component: HacerReviewComponent
    },
    {
        path:'hacer-review/:usuarioId',
        component: HacerReviewComponent
    },
    {
        path:'**',
        redirectTo: 'home',
        pathMatch: 'full'
    }
];
