import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly API = 'https://straddle-parole-register.ngrok-free.dev';
  // private readonly API = 'https://slideshow-greatly-reputation-architectural.trycloudflare.com';
  // private readonly API = 'https://bhavya.dpdns.org';


  private headers = new HttpHeaders({
    'ngrok-skip-browser-warning': 'true',
  });

  constructor(private http: HttpClient) { }
  // SIGNUP
  signup(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.API}/auth/signup`,
      body,
      { headers: this.headers }
    );
  }

  // LOGIN
  login(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.API}/auth/login`,
      body,
      { headers: this.headers }
    );
  }

  // SAVE TOKEN
  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }
  // SAVE USER
saveUser(user: any): void {
  localStorage.setItem('user', JSON.stringify(user));
}

// GET USER
getUser(): any {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

  // GET TOKEN
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // LOGOUT
  logout(): void {
    localStorage.removeItem('token');
     localStorage.removeItem('user');
  }

  // AUTH HEADERS
  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();

    let authHeaders = this.headers;

    if (token) {
      authHeaders = authHeaders.set('Authorization', `Bearer ${token}`);
    }

    return authHeaders;
  }

  uploadBatch(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(
      `${this.API}/api/batches/upload`,
      formData,
      { headers: this.getAuthHeaders() }
    );

  }

  getRecordSps(
    batchId: number,
    recordId: number,
    radiusKm: number
  ): Observable<any> {
    return this.http.get<any>(
      `${this.API}/api/batch-records/${recordId}/available-sps?radiusKm=${radiusKm}`,
      // '${this.API}/api/batch-records/${recordId}/available-sps?radiusKm=${radiusKm}',
      { headers: this.getAuthHeaders() }
    );
  }

  getBatches(
    page: number = 1,
    limit: number = 10,
    filters: any = {},
    sort_by: string = '',
    sort_order: 'ASC' | 'DESC' | '' = '',
  ): Observable<any> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
    };

    if (sort_by && sort_order) {
      const sortFieldMap: Record<string, string> = {
        deliverName: 'deliver_name',
        districtName: 'district_name',
        sellerPersonCount: 'seller_person_count',
        batchId: 'batch_id',
        dCoordinates: 'd_coordinates',
        status: 'status',
        createdAt: 'created_at',
        totalCount: 'total_count',
        id: 'id'
      };
      params.sort_by = sortFieldMap[sort_by] ?? sort_by;
      params.sort_order = sort_order;
    }
    if (filters.status && filters.status.length) {
      params.status = Array.isArray(filters.status)
        ? filters.status.join(',')
        : filters.status;
    }
    if (filters.addedStatusFilters?.length) {
      params.statusFilters = JSON.stringify(filters.addedStatusFilters);
    }
    if (filters.id) {
      params.id = filters.id;
    }
    if (filters.advancedStatusFilters) {

      Object.entries(filters.advancedStatusFilters).forEach(
        ([status, filter]: any) => {

          if (
            filter.operator &&
            filter.value !== null &&
            filter.value !== ''
          ) {

            params[`${status}Operator`] = filter.operator;
            params[`${status}Value`] = filter.value.toString();

          }

        }
      );

    }
    if (filters.totalCountOperator && filters.totalCountValue !== null && filters.totalCountValue !== '') {
      params.totalCount =
        filters.totalCountOperator + filters.totalCountValue.toString();
    }

    if (filters.filePath) {
      params.filePath = filters.filePath;
    }

    if (filters.totalCountOperator && filters.totalCountValue != null) {
      params.totalCount =
        filters.totalCountOperator + filters.totalCountValue.toString();
    }

    if (filters.createdFrom) {
      params.createdAtFrom = filters.createdFrom;
    }

    if (filters.createdTo) {
      params.createdAtTo = filters.createdTo;
    }
    return this.http.get<any>(
      `${this.API}/api/batches`,
      {
        headers: this.getAuthHeaders(),
        params,
      }
    );
  }
  getBatchStats(): Observable<any> {
    return this.http.get<any>(
      `${this.API}/api/batches/status`,
      {
        headers: this.getAuthHeaders(),
      }
    );
  }

  getBatchRecords(
    batchId: number,
    page: number = 1,
    limit: number = 5,
    filters: any = {},
    sort_by: string = '',
    sort_order: 'ASC' | 'DESC' | '' = '',
  ): Observable<any> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
    };



    if (sort_by && sort_order) {
      const sortFieldMap: Record<string, string> = {
        name: 'name',
        districtName: 'district_name',
        sellerPersonCount: 'seller_person_count',
        batchId: 'batch_id',
        coordinates: 'coordinates',
        id: 'id',
      };

      params.sort_by = sortFieldMap[sort_by] ?? sort_by;
      params.sort_order = sort_order;

      console.log('API SORT PARAMS =>', params.sort_by, params.sort_order);
    }

    if (filters.deliverName) {
      params.name = filters.deliverName;
    }

    if (filters.districtName && filters.districtName.length) {
      params.district_name = filters.districtName.join(',');
    }

    if (
      filters.sellerPersonCountOperator &&
      filters.sellerPersonCountValue != null
    ) {
      params.seller_person_count =
        filters.sellerPersonCountOperator +
        filters.sellerPersonCountValue.toString();
    }

    return this.http.get<any>(
      `${this.API}/api/batches/${batchId}/records`,
      {
        headers: this.getAuthHeaders(),
        params,
      }
    );
  }

  getSpDetails(spRecordId: number): Observable<any> {
    return this.http.get<any>(
      `${this.API}/api/sp/${spRecordId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  calculateBatchAvailability(batchId: number, radiusKm: number): Observable<any> {
    return this.http.post<any>(
      `${this.API}/api/batches/${batchId}/calculate-sp?radiusKm=${radiusKm}`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  calculateSingleRecord(recordId: number, radiusKm: number): Observable<any> {
    return this.http.post<any>(
      `${this.API}/api/batches/records/${recordId}/calculate-sp`,
      { radiusKm },
      { headers: this.getAuthHeaders() }
    );
  }
  getDistrictNames(batchId: number): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.API}/api/batches/${batchId}/district-names`,
      { headers: this.getAuthHeaders() }
    );
  }

  processBatch(batchId: number): Observable<any> {
    return this.http.post<any>(
      `${this.API}/api/batches/${batchId}/process`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  spAvailability(body: {
    latitude: number;
    longitude: number;
    radius: number;
  }): Observable<any> {
    return this.http.post<any>(
      `${this.API}/api/availability`,
      body,
      { headers: this.getAuthHeaders() }
    );
  }

  // DOCUMENTS
  getDocuments(
    page: number = 1,
    limit: number = 10,
    filters: any = {},
    sort_by: string = '',
    sort_order: 'ASC' | 'DESC' | '' = '',
  ): Observable<any> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
    };

    if (sort_by && sort_order) {
      const sortFieldMap: Record<string, string> = {
        name: 'name',
        isPublic: 'is_public',
        isActive: 'is_active',
        createdBy: 'created_by',
        isSharable: 'is_sharable',
        createdAt: 'created_at',
        id: 'id'
      };
      params.sort_by = sortFieldMap[sort_by] ?? sort_by;
      params.sort_order = sort_order;
    }

    if (filters.search) params.search = filters.search;
    if (filters.name) params.name = filters.name;
    if (filters.id) params.id = filters.id;
    if (filters.isPublic !== '') params.isPublic = filters.isPublic;
    if (filters.isActive !== '') params.isActive = filters.isActive;
    if (filters.createdBy) params.createdBy = filters.createdBy;
    if (filters.createdAtFrom) params.createdAtFrom = filters.createdAtFrom;
    if (filters.createdAtTo) params.createdAtTo = filters.createdAtTo;

    return this.http.get<any>(
      `${this.API}/api/documents`,
      {
        headers: this.getAuthHeaders(),
        params,
      }
    );
  }
  uploadDocument(file: File, name: string, isPublic: boolean, expiryDate?: Date | null): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('is_public', isPublic.toString());

    if (expiryDate) {
      formData.append(
        'expiry_date',
        expiryDate.toISOString().split('T')[0]
      );
    }

    return this.http.post<any>(
      `${this.API}/api/documents/upload`,
      formData,
      { headers: this.getAuthHeaders() }
    );
  }

  shareDocument(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.API}/api/documents-access`,
      body,
      { headers: this.getAuthHeaders() }
    );
  }

  updateDocument(id: number, body: any): Observable<any> {
    return this.http.patch<any>(
      `${this.API}/api/updatedocuments/${id}`,
      body,
      { headers: this.getAuthHeaders() }
    );
  }

  viewDocumentAccess(id: number): Observable<any> {
    return this.http.get<any>(
      `${this.API}/api/documents/${id}/access`,
      { headers: this.getAuthHeaders() }
    );
  }

  getDocumentRecordsAccess(
    page: number = 1,
    limit: number = 10,
    filters: any = {},
    sort_by: string = '',
    sort_order: 'ASC' | 'DESC' | '' = '',
  ): Observable<any> {
    const params: any = {
      page: page.toString(),
      limit: limit.toString(),
    };

    if (sort_by && sort_order) {
      params.sort_by = sort_by;
      params.sort_order = sort_order;
    }

    if (filters.documentId) params.documentId = filters.documentId;
    if (filters.type) params.type = filters.type;
    if (filters.counterpartyName) params.counterpartyName = filters.counterpartyName;
    if (filters.counterpartyEmail) params.counterpartyEmail = filters.counterpartyEmail;
    if (filters.accessStatus) params.accessStatus = filters.accessStatus;
    if (filters.expiresAtFrom) params.expiresAtFrom = filters.expiresAtFrom;
    if (filters.expiresAtTo) params.expiresAtTo = filters.expiresAtTo;
    if (filters.createdAtFrom) params.createdAtFrom = filters.createdAtFrom;
    if (filters.createdAtTo) params.createdAtTo = filters.createdAtTo;

    return this.http.get<any>(
      `${this.API}/api/documentrecords-access`,
      {
        headers: this.getAuthHeaders(),
        params,
      }
    );
  }
  getDocumentAccessStatusCounts(): Observable<any> {
    return this.http.get<any>(
      `${this.API}/api/documents/status`,
      { headers: this.getAuthHeaders() }
    );
  }
  revokeDocumentAccess(id: number): Observable<any> {
    return this.http.patch<any>(
      `${this.API}/api/documents-access/revoke/${id}`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }
  updateDocumentAccess(id: number, body: any): Observable<any> {
    return this.http.patch<any>(
      `${this.API}/api/documents-access/${id}`,
      body,
      {
        headers: this.getAuthHeaders()
      }
    );
  }
}




