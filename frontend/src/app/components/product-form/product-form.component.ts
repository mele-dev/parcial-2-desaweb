import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import {
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonInput,
  IonTextarea,
  IonToggle,
  IonItem,
  IonLabel,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonIcon,
  IonText,
} from '@ionic/angular/standalone';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { addIcons } from 'ionicons';
import { cameraOutline } from 'ionicons/icons';
import { PhotoService } from 'src/app/services/photo.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss'],
  standalone: true,
  imports: [
    IonText,
    FormsModule,
    RouterLink,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonTextarea,
    IonToggle,
    IonItem,
    IonLabel,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
  ],
})
export class ProductFormComponent implements OnInit {
  public name = signal<string>('');
  public description = signal<string>('');
  public price = signal<string>(''); // lo guardo como string para simplificar el tema del ngModel
  public stock = signal<string>('');
  public category = signal<string>('');
  public resultMessage = signal<string>('');
  public pictureTaken = signal<FormData | undefined>(undefined);

  public enabled = signal<boolean>(true);

  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly photoService = inject(PhotoService);

  public productId?: number;

  constructor() {
    addIcons({ name: cameraOutline });
  }

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.productId = Number(idParam);
      try {
        const product = await this.productService.getProduct(this.productId);
        this.populateForm(product);
      } catch (error) {
        console.error('Error cargando producto', error);
      }
    }
  }

  private populateForm(product: Product): void {
    this.name.set(product.name);
    this.description.set(product.description ?? '');
    this.price.set(String(product.price));
    this.stock.set(String(product.stock));
    this.category.set(product.category);
    this.enabled.set(product.enabled);
  }

  async onSubmit(): Promise<void> {
    const productData: Omit<Product, 'product_id'> = {
      name: this.name(),
      description: this.description() || undefined,
      price: parseFloat(this.price()),
      stock: parseInt(this.stock(), 10),
      category: this.category(),
      enabled: this.enabled(),
    };

    try {
      if (this.productId) {
        await this.productService.updateProduct(this.productId, productData);
      } else {
        await this.productService.createProduct(productData);
      }
      // redirecciono de vuelta al home
      this.router.navigate(['/home']);
    } catch (error) {
      console.error('Error guardando producto', error);
    }
  }

  async makePhoto(productName: string) {
    const capturedPhoto = await this.photoService.takePhoto(productName);
    if (!capturedPhoto) {
      this.resultMessage.set('Error al tomar/subir foto.');
    }
    this.pictureTaken.set(capturedPhoto as FormData);

    await this.productService.uploadPicture(productName, this.pictureTaken()!);
  }
}
