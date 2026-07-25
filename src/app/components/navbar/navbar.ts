import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit, OnDestroy {
  @Output() sidebarToggle = new EventEmitter<boolean>();
  
  userRole: 'inquilino' | 'arrendador' | 'administrador' = 'inquilino';
  isLoggedIn: boolean = false;
  private authSubscription!: Subscription;

  items = [
    { key: 'home', label: 'Home', iconClass: 'fa-solid fa-house', router: '/home' },
    {
      key: 'account',
      label: 'Mi Cuenta',
      iconClass: 'fa-solid fa-user',
      router: '',
    },
    { key: 'roomies', label: 'Roomies', iconClass: 'fa-solid fa-people-group', router: '/roomies' },
    { key: 'arrendadores', label: 'Arrendadores', iconClass: 'fa-solid fa-user-tie', router: '/arrendadores' },
    { key: 'lugares',  label: 'Lugares',  iconClass: 'fa-solid fa-building', router: '/lugares' },
    { key: 'about',   label: 'Nosotros', iconClass: 'fa-solid fa-circle-info', router: '/nosotros' },
    { key: 'help',    label: 'Ayuda',    iconClass: 'fa-solid fa-circle-question', router: '/ayuda' }
  ];

  activeItem = 'home';
  collapsed = true;
  private isHovering = false;
  isMobile = false;
  mobileMenuOpen = false;

  constructor(private authService: Auth, private router: Router) {
    this.checkScreenSize();
  }

  // En navbar.ts, en el método ngOnInit
  ngOnInit() {
    console.log('Navbar inicializando...');
    console.log('Estado inicial localStorage:', localStorage.getItem('signupData'));
    
    // Emitir el estado inicial del sidebar
    this.sidebarToggle.emit(this.collapsed);
    
    // Suscribirse a los cambios del estado de autenticación
    this.authSubscription = this.authService.authState$.subscribe((isLoggedIn) => {
      console.log('🔄 Cambio de estado recibido en navbar:', isLoggedIn);
      this.isLoggedIn = isLoggedIn;
      this.setUserRole();
      console.log('✅ Estado de autenticación actualizado en navbar:', this.isLoggedIn);
    });
  }

  ngOnDestroy() {
    // Limpiar la suscripción para evitar memory leaks
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
    if (this.isMobile) {
      this.collapsed = true;
      this.sidebarToggle.emit(this.collapsed);
      this.mobileMenuOpen = false;
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  select(key: string) {
    this.activeItem = key;
    if (this.isMobile) {
      this.mobileMenuOpen = false;
    }
  }

  expand() {
    if (!this.isMobile) {
      this.collapsed = false;
      this.sidebarToggle.emit(this.collapsed);
    }
  }

  collapse() {
    if (!this.isHovering && !this.isMobile) {
      this.collapsed = true;
      this.sidebarToggle.emit(this.collapsed);
    }
  }

  onEnter() {
    if (!this.isMobile) {
      this.isHovering = true;
      this.expand();
    }
  }

  onLeave() {
    if (!this.isMobile) {
      this.isHovering = false;
      this.collapse();
    }
  }

  @HostListener('document:mousemove', ['$event'])
  onDocMove(e: MouseEvent) {
    if (this.isMobile) return;

    if (this.collapsed && e.clientX < 40) {
      this.expand();
      return;
    }
    if (!this.collapsed && !this.isHovering && e.clientX > 220) {
      this.collapse();
    }
  }

  onLogin() {
    console.log('Iniciar sesión clicked');
    if (this.isMobile) {
      this.mobileMenuOpen = false;
    }
  }

  onLogout() {
    console.log('Cerrando sesión...');
    
    // Limpiar los datos del usuario (esto automáticamente actualizará authState$)
    this.authService.clearUserData();
    
    // Cerrar menú móvil si está abierto
    if (this.isMobile) {
      this.mobileMenuOpen = false;
    }
    
    // Redirigir a home
    this.router.navigate(['/home']);
    
    console.log('Sesión cerrada exitosamente');
  }

  // Método para obtener el rol del usuario y actualizar las rutas dinámicas
  private setUserRole() {
    if (this.isLoggedIn) {
      this.userRole = this.authService.getUserRole();
      console.log('User role obtenido:', this.userRole);
      
      // Actualiza la ruta de "Mi Cuenta" según el rol
      const accountItem = this.items.find((item) => item.key === 'account');
      if (accountItem) {
        accountItem.router =
          this.userRole === 'inquilino'
            ? '/perfilRoomie'
            : this.userRole === 'arrendador'
            ? '/perfilArrendador'
            : '/perfil-administrador';
        
        console.log('Ruta de Mi Cuenta configurada:', accountItem.router);
      }
    } else {
      // Resetear cuando no esté logueado
      this.userRole = 'inquilino';
      const accountItem = this.items.find((item) => item.key === 'account');
      if (accountItem) {
        accountItem.router = '';
      }
    }
  }
}
