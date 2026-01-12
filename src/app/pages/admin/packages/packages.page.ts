import { Component, OnInit } from '@angular/core';
import { PackagesService, Package } from '../../../services/packages.service';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';

@Component({
    selector: 'app-packages',
    templateUrl: './packages.page.html',
    styleUrls: ['./packages.page.scss'],
    standalone: false
})
export class PackagesPage implements OnInit {
    packages: Package[] = [];
    isLoading = false;

    constructor(
        private packagesService: PackagesService,
        private alertCtrl: AlertController,
        private loadingCtrl: LoadingController,
        private toastCtrl: ToastController
    ) { }

    ngOnInit() {
        this.loadPackages();
    }

    ionViewWillEnter() {
        this.loadPackages();
    }

    loadPackages(event?: any) {
        if (!event) this.isLoading = true;

        // We pass true to get all packages including inactive ones
        this.packagesService.getPackages(true).subscribe({
            next: (res) => {
                if (!event) this.isLoading = false;
                if (res.success && res.data && Array.isArray(res.data)) {
                    this.packages = res.data;
                } else {
                    // If success is false or data invalid
                    console.log('Load packages response:', res);
                }
                if (event) event.target.complete();
            },
            error: async (err) => {
                if (!event) this.isLoading = false;
                console.error('Load packages error:', err);

                const alert = await this.alertCtrl.create({
                    header: 'Gagal Memuat',
                    message: 'Gagal memuat daftar paket. Pastikan Database sudah diupdate dan API backend berjalan.',
                    buttons: ['OK']
                });
                await alert.present();

                if (event) event.target.complete();
            }
        });
    }

    async deletePackage(pkg: Package) {
        const alert = await this.alertCtrl.create({
            header: 'Konfirmasi',
            message: `Apakah Anda yakin ingin menonaktifkan paket "${pkg.name}"?`,
            buttons: [
                {
                    text: 'Batal',
                    role: 'cancel'
                },
                {
                    text: 'Nonaktifkan',
                    handler: () => {
                        this.performDelete(pkg.id!);
                    }
                }
            ]
        });
        await alert.present();
    }

    async performDelete(id: number) {
        const loading = await this.loadingCtrl.create({ message: 'Memproses...' });
        await loading.present();

        this.packagesService.deletePackage(id).subscribe({
            next: async () => {
                loading.dismiss();
                this.loadPackages();
                const toast = await this.toastCtrl.create({
                    message: 'Paket berhasil dinonaktifkan',
                    duration: 2000,
                    color: 'success'
                });
                await toast.present();
            },
            error: async () => {
                loading.dismiss();
                const toast = await this.toastCtrl.create({
                    message: 'Gagal memproses',
                    duration: 2000,
                    color: 'danger'
                });
                await toast.present();
            }
        });
    }

    formatPrice(price: number) {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
    }
}
