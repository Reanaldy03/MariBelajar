import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Package {
    id?: number;
    name: string;
    description: string;
    price: number;
    subjects: string;
    level: string;
    duration: string;
    isActive: boolean;
}

export interface PackageResponse {
    success: boolean;
    message?: string;
    data?: Package[] | Package;
}

@Injectable({
    providedIn: 'root'
})
export class PackagesService {
    private apiUrl = environment.apiUrl || 'http://localhost/api-maribelajar';
    private endpoint = '';

    constructor(private http: HttpClient) {
        // Check if we are using the PHP API (XAMPP) which ends in .php
        // Check for common patterns: 'maribelajar-api', '127.0.0.1', 'localhost'
        const isPhpApi = this.apiUrl.includes('maribelajar') ||
            this.apiUrl.includes('127.0.0.1') ||
            this.apiUrl.includes('localhost');

        if (isPhpApi) {
            this.endpoint = `${this.apiUrl}/api-packages.php`;
        } else {
            // Fallback for REST API (Node/Laravel)
            this.endpoint = `${this.apiUrl}/packages`;
        }

        console.log('PackagesService initialized with endpoint:', this.endpoint);
    }

    getPackages(showAll: boolean = false): Observable<PackageResponse> {
        const url = showAll ? `${this.endpoint}?admin=true` : this.endpoint;
        return this.http.get<PackageResponse>(url);
    }

    getPackageById(id: number): Observable<PackageResponse> {
        return this.http.get<PackageResponse>(`${this.endpoint}?id=${id}`);
    }

    createPackage(pkg: Package): Observable<PackageResponse> {
        return this.http.post<PackageResponse>(this.endpoint, pkg);
    }

    updatePackage(id: number, pkg: Package): Observable<PackageResponse> {
        // Ensure isActive is boolean or number as API expects
        return this.http.put<PackageResponse>(`${this.endpoint}?id=${id}`, pkg);
    }

    deletePackage(id: number): Observable<PackageResponse> {
        return this.http.delete<PackageResponse>(`${this.endpoint}?id=${id}`);
    }
}
