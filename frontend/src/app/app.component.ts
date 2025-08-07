import { Component, inject, resource, signal } from '@angular/core';
import { MenuController, IonBadge } from '@ionic/angular/standalone';
import { RouterLink, Router } from '@angular/router';
import {
  IonApp,
  IonMenu,
  IonContent,
  IonItem,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonRouterLink,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonButton,
  IonTitle,
  IonSearchbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  mailOutline,
  mailSharp,
  paperPlaneOutline,
  paperPlaneSharp,
  heartOutline,
  heartSharp,
  archiveOutline,
  archiveSharp,
  trashOutline,
  trashSharp,
  warningOutline,
  warningSharp,
  bookmarkOutline,
  bookmarkSharp,
  cartOutline,
  cartSharp,
  bagOutline,
  logOutOutline,
} from 'ionicons/icons';
import { AuthService } from './services/auth.service';
import { CartComponent } from './pages/cart/cart.component';
import { WebsocketService } from './services/websocket.service';
import { CartService } from './services/cart.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink,
    IonApp,
    IonMenu,
    IonContent,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterLink,
    IonRouterOutlet,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonButton,
    IonTitle,
    CartComponent,
    IonSearchbar,
    IonBadge
],
})
export class AppComponent {
  public readonly authService = inject(AuthService);
  private readonly menuController = inject(MenuController);
  private readonly router = inject(Router);

  readonly SEARCH_DEBOUNCE_TIME_MS = 300;
  private readonly websocketService = inject(WebsocketService);
  private readonly cartService = inject(CartService);

  public readonly currentUser = resource({
    params: this.websocketService.login,
    loader: async () => {
      if (!this.authService.isThereSomeone()) {
        return null;
      }
      return await this.authService.getCurrentUser();
    },
  });

  public readonly cartProductsAmount = resource({
    params: this.websocketService.carrito,
    loader: async () => {
      const cartAmount = (await this.cartService.getCart(Number(localStorage.getItem('user_id')))).quantity;
      if (cartAmount) {
        return cartAmount;
      } else {
        return 0;
      }
    }
  })

  get isLoggedIn(): boolean {
    return this.authService.isThereSomeone();
  }

  constructor() {
    addIcons({
      mailOutline,
      mailSharp,
      paperPlaneOutline,
      paperPlaneSharp,
      heartOutline,
      heartSharp,
      archiveOutline,
      archiveSharp,
      trashOutline,
      trashSharp,
      warningOutline,
      warningSharp,
      bookmarkOutline,
      bookmarkSharp,
      cartOutline,
      cartSharp,
      
    });
  }

  async openCartMenu(): Promise<void> {
    await this.menuController.open('cart-menu');
  }

  onSearch(event: CustomEvent): void {
    const value: string = (event.detail?.value ?? '').trim();
    if (value.length === 0) {
      this.router.navigate(['/home']);
      return;
    }
    this.router.navigate(['/home'], { queryParams: { q: value } });
  }

  out() {
    this.authService.logOut();
  }

  public appPages = [
    { title: 'Inbox', url: '/folder/inbox', icon: 'mail' },
    { title: 'Outbox', url: '/folder/outbox', icon: 'paper-plane' },
    { title: 'Favorites', url: '/folder/favorites', icon: 'heart' },
    { title: 'Archived', url: '/folder/archived', icon: 'archive' },
    { title: 'Trash', url: '/folder/trash', icon: 'trash' },
    { title: 'Spam', url: '/folder/spam', icon: 'warning' },
  ];
  public labels = ['Family', 'Friends', 'Notes', 'Work', 'Travel', 'Reminders'];
}
