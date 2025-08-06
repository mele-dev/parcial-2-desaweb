import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  OnInit,
  resource,
} from '@angular/core';
import { Product } from '../../models/product.model';
import { IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonImg, IonButton, IonIcon, IonButtons, IonBadge, IonAlert, IonContent } from '@ionic/angular/standalone';
import { CurrencyPipe } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  imageOutline,
  pencilOutline,
  trashBinOutline,
} from 'ionicons/icons';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { UserService } from 'src/app/services/user.service';
import { PhotoService } from 'src/app/services/photo.service';
import { CartService } from 'src/app/services/cart.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss'],
  imports: [
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonImg,
    IonButton,
    IonIcon,
    CurrencyPipe,
    RouterLink,
    IonImg,
    IonButtons,
    IonBadge,
    IonAlert,
],
})
export class ProductCardComponent implements OnInit {
  constructor() {
    addIcons({ name: trashBinOutline, pencilOutline, imageOutline });
  }

  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly productService = inject(ProductService);
  private readonly photoService = inject(PhotoService);

  public isAdmin = signal<boolean>(false);
  public pictureTaken = signal<FormData | undefined>(undefined);
  public pictureSrc = signal<string>('');
  public hasPicture = signal<boolean>(true);
  public resultMessage = signal<string>('');

  public showDeleteAlert = signal<boolean>(false);
  public deleteAlertButtons = [
    {
      text: 'Cancelar',
      role: 'cancel',
      handler: () => this.cancelDeleteProduct(),
    },
    {
      text: 'Borrar producto',
      role: 'destructive',
      handler: () => this.confirmDeleteProduct(),
    },
  ];

  onDeleteProduct(): void {
    this.showDeleteAlert.set(true);
  }

  async confirmDeleteProduct(): Promise<void> {
    try {
      if (this.product.product_id === undefined) {
        console.error('Producto sin identificador, no se puede borrar');
        return;
      }

      await this.productService.deleteProduct(this.product.product_id);
      this.productDeleted.emit(this.product.product_id);
    } catch (error) {
      console.error('Error borrando producto', error);
    }
    this.showDeleteAlert.set(false);
  }

  cancelDeleteProduct(): void {
    this.showDeleteAlert.set(false);
  }

  @Input({ required: true })
  product!: Product;

  @Output() productDeleted = new EventEmitter<number>();

  public pic = resource({
    params: () => {
      return this.isAdmin;
    },
    loader: async () => {
      const name = this.product.name.replace(/ /g, '-').toLowerCase();
      return this.pictureSrc.set(
        `http://localhost/backend/products/${name}/picture`
      );
    },
  });

  async ngOnInit() {
    this.isAdmin.set((await this.authService.getCurrentUser()).is_admin);
    this.hasPicture.set(
      await this.photoService.hasProductPicture(this.product.name)
    );
  }

  get isLoggedIn(): boolean {
    return this.authService.isThereSomeone();
  }

  async makePhoto() {
    const capturedPhoto = await this.photoService.takePhoto(this.product.name);
    if (!capturedPhoto) {
      this.resultMessage.set('Error al tomar/subir foto.');
    }
    this.pictureTaken.set(capturedPhoto as FormData);

    await this.productService.uploadPicture(
      this.product.name,
      this.pictureTaken()!
    );
  }

  async onAddToCart(): Promise<void> {
    if (!this.authService.isThereSomeone()) {
      return;
    }
    if (!this.product.product_id) {
      return;
    }
    const userId = Number(localStorage.getItem(`user_id`));
    if (!userId) {
      return;
    }
    try {
      await this.cartService.addProduct(userId, this.product.product_id, 1);
    } catch (error) {
      console.error(`Error agregando producto al carrito`, error);
    }
  }
}
