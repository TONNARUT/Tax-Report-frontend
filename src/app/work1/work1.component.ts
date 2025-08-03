import { Component, OnInit, ChangeDetectorRef, NgZone, ViewChild,ElementRef } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
declare var bootstrap: any;
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReportService } from 'src/app/services/report/report.service';

@Component({
  selector: 'app-work1',
  templateUrl: './work1.component.html',
  styleUrls: ['./work1.component.scss']
})

export class Work1Component implements OnInit {

barChartOptions: any = {};
pieChartOptions: any = {};

    // all columns for table
    defaultColumns: string[] = [ 
      'Order',
      'User ID',
      'Full Name',
      'Date of Birth',
      'Age',
      'Gender',
      'Date of Registration',
      'Registered By'
    ];
    
    //page distributon
    pageSize = 10; // default page size is 10 info per page
    currentPage = 1; //default current page
  
    //add row method
    //addRow() {
      //const newRow: any = {isEditing:true}; //create empty row with isEdit is True
      //this.allColumns.forEach(col => newRow[col] = '');// Initialize Each Column with an Empty Value prepare for user input
      //this.users.push(newRow);//push new row to users array
      //localStorage.setItem('users', JSON.stringify(this.users));//saves update to local storage
   // }
  
    //save user method
    saveUser(index: number) {
      const userToSave = this.users[index];// get user to save
      // List of columns to check (skip 'Order' and 'Age' since 'Age' is calculated automatically and 'Order' is just an index)
      const requiredColumns = this.allColumns.filter(col => col !== 'Order' && col !== 'Age');
      //loop through each required column and check if it has a value
      for (const col of requiredColumns) {
        if (!userToSave[col] || userToSave[col].toString().trim() === '') {
          alert('Please fill in all information'); //if any column is empty, alert user
          return; // return to prevent saving
        }
      }
      userToSave.isEditing = false; //set is editing to fals
      localStorage.setItem('users', JSON.stringify(this.users));//update to local storage
    }
  
  
    //edit method
    toggleEdit(index: number) {
      const user = this.users[index]; //get user to edit
      // If user is not editing, we can log the saved user
      if (user.isEditing){
        console.log('Saved user:',user);
      }
      user.isEditing = !user.isEditing;// if it was True, it becoms False and vice versa
    }
  
  
    //delete user method
    deleteRow(index: number) {
      this.users.splice(index, 1);
      // Re-index Order
      this.users.forEach((user, idx) => {
        user['Order'] = idx + 1;
        user['order'] = idx + 1;
      });
      localStorage.setItem('users', JSON.stringify(this.users));
    }
  
  
    // returns only the suers for the cuurent page
    get pagedUsers(){
      // page1 index = 0, page2 index = 10, page3 index = 20, etc.
      const startIndex = (this.currentPage -1) * this.pageSize; //calculate start index
      // page1 shows 0-9, page2 shows 10-19, etc.
      return this.sortedUsers.slice(startIndex, startIndex + this.pageSize); //return sliced array based on page size
    }
  
  
    //get total pages
    get totalPages() {
    return Math.ceil(this.users.length / this.pageSize);
    } 
  
    sortColumn: string = '';
    sortDirection: 'asc' | 'desc' = 'asc';
  
    // search method
    searchTerm = '';
    searchTermID = '';
    searchTermFullName = '';
    searchTermDoB = '';
    searchTermAge = '';
    searchTermGender = '';
    searchTermRegistrationDate = '';
    searchTermRegisteredBy = '';
    searchTermLastName = '';
    get filteredUsers() {
    let filtered = [...this.users];
  
    if (this.searchTermID.trim()) {
      const term = this.searchTermID.trim().toLowerCase();
      filtered = filtered.filter(user =>
        user['User ID']?.toString().toLowerCase().includes(term)
      );
    }
  
    if (this.searchTermFullName.trim()) {
      const term = this.searchTermFullName.trim().toLowerCase();
      filtered = filtered.filter(user =>
        user['Full Name']?.toString().toLowerCase().includes(term)
      );
    }
  
    if (this.searchTermDoB) {
      const term = this.formatDate(this.searchTermDoB); // format bsDatepicker value to string
      filtered = filtered.filter(user =>
      this.formatDate(user['Date of Birth']) === term
    );
  }
  if (this.searchTermAge.trim()) {
    const age = parseInt(this.searchTermAge.trim(), 10);
    if (!isNaN(age)) {
      filtered = filtered.filter(user =>
        this.getAge(user['Date of Birth']) === age
      );
    }
  }
  if (this.searchTermGender.trim()) {
    const selected = this.searchTermGender.trim().toLowerCase();
    if (selected === 'male and female') {
      filtered = filtered.filter(user => {
        const gender = (user['Gender'] || '').toLowerCase().trim();
        return gender === 'male' || gender === 'female';
      });
    } else {
      filtered = filtered.filter(user =>
        (user['Gender'] || '').toLowerCase().trim() === selected
      );
    }
  }
  if (this.searchTermRegistrationDate) {
    const term = this.formatDate(this.searchTermRegistrationDate);
    filtered = filtered.filter(user =>
      this.formatDate(user['Date of Registration']) === term
    );
  }
  if (this.searchTermRegisteredBy.trim()) {
    const term = this.searchTermRegisteredBy.trim().toLowerCase();
    filtered = filtered.filter(user =>
      (user['Registered By'] || user.createBy || '')
        .toString()
        .toLowerCase()
        .trim() === term
    );
  }
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      filtered = filtered.filter(user =>
        (user['User ID']?.toString().toLowerCase().includes(term)) ||
        (user['Full Name']?.toString().toLowerCase().includes(term))
      );
    }
  
    return filtered;
  }
  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
  clearAdvancedSearch(): void {
    this.searchTermID = '';
    this.searchTermFullName = '';
    this.searchTermDoB = '';
    this.searchTermAge = '';
    this.searchTermGender = '';
    this.searchTermRegistrationDate = '';
    this.searchTermRegisteredBy = '';
  }
  
    // Method to handle column sorting
    sort(column: string) {
      if (this.sortColumn === column) {
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortColumn = column;
        this.sortDirection = 'asc';
      }
    }
  sortData(): void {
    if (!this.sortColumn) return;
  
    this.filteredUsers.sort((a: any, b: any) => {
      const valA = a[this.sortColumn];
      const valB = b[this.sortColumn];
  
      if (valA == null && valB != null) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA != null && valB == null) return this.sortDirection === 'asc' ? 1 : -1;
      if (valA == null && valB == null) return 0;
  
      const aValue = typeof valA === 'string' ? valA.toLowerCase() : valA;
      const bValue = typeof valB === 'string' ? valB.toLowerCase() : valB;
  
      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }
  onSortSelect(col: string) {
    if (this.sortColumn === col) {
      // Toggle direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = col;
      this.sortDirection = 'asc';
    }
  }
    get sortedUsers() {
      if (!this.sortColumn) return this.filteredUsers;
      return [...this.filteredUsers].sort((a, b) => {
        const valA = a[this.sortColumn] || '';
        const valB = b[this.sortColumn] || '';
        if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
  
    
  
    extraColumns: string[] = [];
    users: any[] = [];
  
    get allColumns() {
      return [...this.extraColumns, ...this.defaultColumns];
    }
  
    getAge(dob: string): number | '' {
      if (!dob) return '';
      // If dob is in DD/MM/YYYY, convert to YYYY-MM-DD
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(dob)) {
        const [day, month, year] = dob.split('/');
        dob = `${year}-${month}-${day}`;
      }
      const birthDate = new Date(dob);
      if (isNaN(birthDate.getTime())) return '';
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    }
  
    constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone, private http:HttpClient,private reportService: ReportService) {
    }
  
    ngOnInit(): void {
      this.callApi()
      // const savedUsers = localStorage.getItem('users');
      // if (savedUsers) {
      //   this.users = JSON.parse(savedUsers);
      // } else {
        //this.addRow();
      // }
    }
    deleteIndex: number | null = null;
  
  
  setDeleteIndexById(userId: string) {
    this.deleteIndex = this.users.findIndex(u => u['User ID'] === userId);
  }
  
    getUserIndex(user: any): number {
      return this.users.indexOf(user);
    }
  
    get deleteUserId(): string {
    if (this.deleteIndex !== null && this.users[this.deleteIndex]) {
      return this.users[this.deleteIndex]['User ID'] || '';
    }
    return '';
  }
  
deleteAndClose() {
  if (this.deleteIndex !== null) {
    const deletedUser = this.users[this.deleteIndex];
    const idToDelete = deletedUser['Order']; // or deletedUser.id if mapped directly

    // Call backend delete API
    this.callApiDelete(idToDelete);

    // Remove from local list
    this.users.splice(this.deleteIndex, 1);
    this.deleteIndex = null;
    localStorage.setItem('users', JSON.stringify(this.users));

    // Adjust current page
    const totalPages = Math.max(1, Math.ceil(this.users.length / this.pageSize));
    if (this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }

    // Hide modal
    (window as any).$ && (window as any).$('#exampleModal').modal('hide');
  }
}

    downloadExcel() {
      // Prepare export data with Order and Age columns in the correct order
      const exportData = this.users.map((user, idx) => {
        const { isEditing, ...rest } = user;
        return {
          Order: idx + 1,
          'User ID': rest['User ID'] || rest.username || '',
          'Full Name': rest['Full Name'] || ((rest.name || '') + ' ' + (rest.lastname || '')),
          'Date of Birth': rest['Date of Birth'] || rest.birthday || '',
          Age: rest.Age || rest.age || this.getAge(rest['Date of Birth'] || rest.birthday),
          Gender: rest.Gender || rest.gender || '',
          'Date of Registration': rest['Date of Registration'] || rest.createDate || '',
          'Registered By': rest['Registered By'] || rest.createBy || '',
          // Add extra columns if needed
          ...this.extraColumns.reduce((obj, col) => ({ ...obj, [col]: rest[col] }), {})
        };
      });
  
      // Create worksheet and workbook
      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Users');
  
      // Generate buffer and save
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'users.xlsx');
    }
  
    newUser: any = {
      id: '',
      name: '',
      lastname: ''
    }
    ; // holds form data for new user
    // To programmatically close the modal
    @ViewChild('testModalCloseBtn') testModalCloseBtn!: ElementRef;
  
   selectedUserIndex: number | null = null;  // track which user is editing; null means adding new
  modalTitle = 'Add New User';
  modalButtonText = 'Add User';
  
  openAddUserModal() {
    this.isEditMode = false;
    this.selectedUserIndex = null;
    this.modalTitle = 'Add New User';
    this.modalButtonText = 'Add User';
    // Clear newUser keys for all columns, so the form inputs clear correctly:
    this.newUser = {};
    this.allColumns.forEach(col => {
      if (col !== 'Order' && col !== 'Age') {
        this.newUser[col] = '';
      }
    });
    this.newUser['User ID'] = Math.random().toString(36).substring(2, 10).toUpperCase();
    (window as any).$ && (window as any).$('#testModal').modal('show');
  }
  
  openEditUserModal(index: number) {
    this.isEditMode = true;
    this.selectedUserIndex = index;
    this.modalTitle = 'Edit User';
    this.modalButtonText = 'Save'; 
    this.newUser = this.users[index];
    //this.newUser.order = this.newUser.id;
    this.newUser.username = this.newUser.username;
    this.newUser.fullname = this.newUser.name +' '  + this.newUser.lastname;
    this.newUser.birthday = this.newUser.birthday;
    this.newUser.age = this.newUser.age;
    this.newUser.gender = this.newUser.gender;
    this.newUser.create_date = this.newUser.create_date;
    this.newUser.createBy = this.newUser.createBy;
    (window as any).$ && (window as any).$('#testModal').modal('show');
  }
  
  todayString: string = new Date().toISOString().split('T')[0]; // 'yyyy-MM-dd'
  saveNewUser() {
  // Auto-increment Order (max Order + 1)
  const lastOrder = this.users.length
    ? Math.max(...this.users.map(u => Number(u.Order) || 0))
    : 0;
  this.newUser.id = lastOrder + 1;
  this.newUser.newuser = this.newUser.newuser;
  // Split full name into name and lastname
  const fullName = this.newUser.fullname?.trim().split(' ');
  this.newUser['Full Name'] = this.newUser.fullname;
  this.newUser.name = fullName?.[0] || '';
  this.newUser.lastname = fullName?.slice(1).join(' ') || '';

  // Format date fields to 'yyyy-MM-dd'
  if (this.newUser.birthday) {
    this.newUser['Date of Birth'] = this.formatToYYYYMMDD(this.newUser.birthday);
  }
  if (this.newUser.createDate) {
    this.newUser['Date of Registration'] = this.formatToYYYYMMDD(this.newUser.createDate);
  }

  // Copy other fields
  this.newUser['Gender'] = this.newUser.gender;
  this.newUser['Registered By'] = this.newUser.createBy;
  this.newUser.age = this.getAge(this.newUser['Date of Birth']);

  // Save or update user
  if (this.selectedUserIndex === null) {
    this.users.push({ ...this.newUser, isEditing: false });
  } else {
    // Keep the same Order for edited user
    this.newUser.Order = this.users[this.selectedUserIndex].Order;
    this.users[this.selectedUserIndex] = { ...this.newUser, isEditing: false };
  }

 //localStorage.setItem('users', JSON.stringify(this.users));
  if (this.isEditMode) {
    this.newUser['Date of Registration'] = this.todayString;
  this.newUser['createDate'] = this.todayString;
    this.callApiEdit(); // For updating user
  } else {
    (window as any).$ && (window as any).$('#testModal').modal('show');
    this.callApiSave(); // For adding new user
  }
  this.newUser = {};
  this.selectedUserIndex = null;
  (window as any).$ && (window as any).$('#testModal').modal('hide');
}
formatToYYYYMMDD(date: any): string {
  if (!date) return '';
  let d: Date;

  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'string') {
    // Accepts 'YYYY-MM-DD' or 'DD/MM/YYYY'
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split('-').map(Number);
      d = new Date(year, month - 1, day);
    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      const [day, month, year] = date.split('/').map(Number);
      d = new Date(year, month - 1, day);
    } else {
      d = new Date(date);
    }
  } else {
    d = new Date(date);
  }

  // Use local time, not UTC!
  const year = d.getFullYear();
  const month = ('0' + (d.getMonth() + 1)).slice(-2);
  const day = ('0' + d.getDate()).slice(-2);
  return `${year}-${month}-${day}`;
}
formatToDDMMYYYY(date: any): string {
  if (!date) return '';
  const d = new Date(date);
  const day = ('0' + d.getDate()).slice(-2);
  const month = ('0' + (d.getMonth() + 1)).slice(-2);
  const buddhistYear = d.getFullYear() + 543; // 🔺 Add 543 here
  return `${day}/${month}/${buddhistYear}`;
}
  
  isEditMode: boolean = false;
  toggleEditMode() {
    this.isEditMode = !this.isEditMode;
  }
today: Date = new Date(new Date().toISOString().split('T')[0]);
    formData = {
      birthdate: null as Date | null,
      age: null as number | null
    };
  
    onBirthdateChange(birthdate: Date | null): void {
      this.formData.birthdate = birthdate;

      if (birthdate) {
        this.formData.age = this.calculateAge(birthdate);
      } else {
        this.formData.age = null;
      }
    }
  
    calculateAge(birthdate: Date): number {
      const today = new Date();
      const birth = new Date(birthdate);
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
  
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birth.getDate())
      ) {
        age--;
      }
      localStorage.setItem('users', JSON.stringify(this.users));
      return age;
    }
callApi() {
  this.http.get<any[]>('http://localhost:8778/ton-controller')
    .toPromise()
    .then(response => {
      this.users = response.map((user, idx) => ({
        ...user,
        Order: user.id,
        'User ID': user.username,
        isEditing: false
      }));
      this.updateCharts(); // <-- Add this line
    });
}
callApiSave() {
  const fullName = this.newUser.fullname?.trim().split(' ') || [];

  const name = fullName[0] || '';
  const lastname = fullName.slice(1).join(' ') || '';
  const calculatedAge = this.getAge(this.newUser['birthday']);
  const params = {

    id: this.newUser['Order'],                      // frontend 'Order' → backend 'id'
    username: this.newUser['User ID'],             // frontend 'username' → backend 'userID'
    firstname: name,         // combine name and lastname
    lastname: lastname,
    age: calculatedAge,
    gender: this.newUser['gender'],
    bdString: this.newUser['birthday']
      ? this.formatToDDMMYYYY(this.newUser['birthday'])
      : null,
    birthday: this.newUser['birthday']
      ? this.formatToYYYYMMDD(this.newUser['birthday'])
      : null,
    createDate: this.newUser['createDate']
    ? new Date(this.newUser['createDate']).toISOString()
    : null,
    createBy: this.newUser['createBy'] || 'unknown',

    // not from frontend → generated by frontend
    updateDate: new Date().toISOString(),
    updateBy: 'none'
  };
  console.log(params)
  this.http.post<any>('http://localhost:8778/ton-controller/save-data', params)
    .toPromise()
    .then(response => {
      console.log('Saved successfully:', response);
    })
    .catch(error => {
      console.error('Save failed:', error);
    });
}
callApiEdit() {
  if (this.selectedUserIndex === null) return;

  const userToUpdate = this.newUser;
  const fullName = userToUpdate.fullname?.trim().split(' ') || [];

  const name = fullName[0] || '';
  const lastname = fullName.slice(1).join(' ') || '';
  const calculatedAge = this.getAge(userToUpdate['birthday']);

  const params = {
    id: userToUpdate['Order'],
    username: userToUpdate['User ID'],
    firstname: name,
    lastname: lastname,
    age: calculatedAge,
    gender: userToUpdate['gender'],
    bdString: userToUpdate['birthday']
      ? this.formatToDDMMYYYY(userToUpdate['birthday'])
      : null,
    birthday: userToUpdate['birthday']
      ? this.formatToYYYYMMDD(userToUpdate['birthday'])
      : null,
    createDate: userToUpdate['createDate']
      ? new Date(userToUpdate['createDate']).toISOString()
      : null,
    createBy: userToUpdate['createBy'] || 'unknown',
    updateDate: new Date().toISOString(),
    updateBy: 'system update'
  };

  const id = userToUpdate['Order']; // or userToUpdate.id, if mapped directly

  this.http.put<any>(`http://localhost:8778/ton-controller/${id}`, params)
    .toPromise()
    .then(response => {
      console.log('Updated successfully:', response);
    })
    .catch(error => {
      console.error('Update failed:', error);
    });
} 
callApiDelete(id: number) {
  this.http.delete(`http://localhost:8778/ton-controller/${id}`)
    .toPromise()
    .then(() => {
      console.log(`Deleted user with id ${id}`);
    })
    .catch(error => {
      console.error(`Delete failed for id ${id}:`, error);
    });
}
callApiFilter(filter: Partial<TonUserModel>): Observable<TonUserModel[]> {
  let params = new HttpParams();

  if (filter.username) params = params.set('username', filter.username);
  if (filter.firstname) params = params.set('firstname', filter.firstname);
  if (filter.lastname) params = params.set('lastname', filter.lastname);
  if (filter.age !== undefined && filter.age !== null) params = params.set('age', filter.age.toString());
  if (filter.birthday) params = params.set('birthday', filter.birthday);      // ensure 'yyyy-MM-dd' string
  if (filter.createDate) params = params.set('createDate', filter.createDate); // ensure 'yyyy-MM-dd' string
  if (filter.createBy) params = params.set('createBy', filter.createBy);

  return this.http.get<TonUserModel[]>('http://localhost:8778/ton-controller/search-all', { params });
}

applyBackendFilter() {
  const filter: Partial<TonUserModel> = {};

  if (this.searchTermID) filter.username = this.searchTermID.trim();
  if (this.searchTermFullName) filter.firstname = this.searchTermFullName.trim();
  if (this.searchTermLastName) filter.lastname = this.searchTermLastName.trim();

  // Always convert to yyyy-MM-dd string
  if (this.searchTermDoB) {
    filter.birthday = this.formatToYYYYMMDD(this.searchTermDoB);
  }
  if (this.searchTermAge) filter.age = Number(this.searchTermAge);

  if (this.searchTermRegistrationDate) {
    filter.createDate = this.formatToYYYYMMDD(this.searchTermRegistrationDate);
  }
  if (this.searchTermRegisteredBy) filter.createBy = this.searchTermRegisteredBy;

  console.log('>>>', filter)
  this.callApiFilter(filter).subscribe(users => {
    // Map backend fields to frontend fields
    this.users = users.map((user, idx) => ({
      ...user,
      'User ID': user.username,
      'Full Name': user.firstname && user.lastname ? user.firstname + ' ' + user.lastname : user.firstname || user.lastname || '',
      'Date of Birth': user.birthday,
      Age: user.age,
      Gender: user.gender,
      'Date of Registration': user.createDate,
      'Registered By': user.createBy,
      Order: idx + 1,
      isEditing: false,
      name: user.firstname || '',
      lastname: user.lastname || ''
    }));
    this.currentPage = 1;
    this.updateCharts();
  });
}
getAgeRanges() {
  return ['0-10', '11-20', '21-30', '31-40', '41-50', '51+'];
}

getAgeCounts() {
  const ranges = [0, 0, 0, 0, 0, 0];
  for (const u of this.users) {
    const age = u.age;
    if (age <= 10) ranges[0]++;
    else if (age <= 20) ranges[1]++;
    else if (age <= 30) ranges[2]++;
    else if (age <= 40) ranges[3]++;
    else if (age <= 50) ranges[4]++;
    else ranges[5]++;
  }
  return ranges;
}
 showCharts = false; 
getGenderStats() {
  const stats = { Male: 0, Female: 0, Other: 0 };

  for (const u of this.users) {
    const gender = u.gender as keyof typeof stats;
    if (gender in stats) stats[gender]++;
    else stats.Other++;
  }

  return Object.entries(stats).map(([name, value]) => ({ name, value }));
}


updateCharts() {
  // Pastel color palette
  const pastelColors = [
    '#a3c9e2', // blue
    '#f7b7a3', // peach
    '#b5ead7', // mint
    '#ffdac1', // cream
    '#c7ceea', // lavender
    '#f6c6ea', // pink
    '#f9f9c5', // yellow
    '#b5ead7', // mint
  ];

  // Age Distribution Bar Chart
  this.barChartOptions = {
    title: { 
      text: 'User Age Distribution', 
      left: 'center', 
      textStyle: { color: '#5a5a89', fontWeight: 'bold', fontSize: 20, fontFamily: 'Poppins, sans-serif' } 
    },
    tooltip: { 
      backgroundColor: '#fff', 
      borderColor: '#a3c9e2', 
      textStyle: { color: '#5a5a89', fontFamily: 'Poppins, sans-serif' } 
    },
    grid: { left: 40, right: 20, bottom: 40, top: 60, containLabel: true },
    xAxis: {
      type: 'category',
      data: this.getAgeRanges(),
      axisLine: { lineStyle: { color: '#a3c9e2' } },
      axisLabel: { color: '#5a5a89', fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#a3c9e2' } },
      splitLine: { lineStyle: { color: '#e0e7ff' } },
      axisLabel: { color: '#5a5a89', fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' }
    },
    series: [{
      name: 'Users',
      type: 'bar',
      data: this.getAgeCounts(),
      itemStyle: {
        color: (params: any) => pastelColors[params.dataIndex % pastelColors.length],
        borderRadius: [12, 12, 0, 0],
        shadowColor: 'rgba(163,201,226,0.2)',
        shadowBlur: 10
      },
      barWidth: '50%',
      emphasis: {
        itemStyle: {
          color: '#5a5a89'
        }
      }
    }]
  };

  // Gender Pie Chart
  this.pieChartOptions = {
    title: { 
      text: 'Gender Ratio', 
      left: 'center', 
      textStyle: { color: '#5a5a89', fontWeight: 'bold', fontSize: 20, fontFamily: 'Poppins, sans-serif' } 
    },
    tooltip: { 
      trigger: 'item', 
      backgroundColor: '#fff', 
      borderColor: '#f7b7a3', 
      textStyle: { color: '#5a5a89', fontFamily: 'Poppins, sans-serif' } 
    },
    legend: { 
      bottom: 10, 
      left: 'center', 
      textStyle: { color: '#5a5a89', fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' } 
    },
    series: [{
      name: 'Gender',
      type: 'pie',
      radius: ['45%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 12,
        borderColor: '#fff',
        borderWidth: 3,
        shadowColor: 'rgba(247,183,163,0.15)',
        shadowBlur: 10
      },
      color: [pastelColors[1], pastelColors[2], pastelColors[4]],
      label: {
        show: true,
        color: '#5a5a89',
        fontWeight: 'bold',
        fontSize: 14,
        fontFamily: 'Poppins, sans-serif'
      },
      data: this.getGenderStats(),
      emphasis: {
        itemStyle: {
          shadowBlur: 20,
          shadowOffsetX: 0,
          shadowColor: 'rgba(90,90,137,0.18)'
        }
      }
    }]
  };
}
downloadReport() {
  this.reportService.getPdfReport().subscribe(base64 => {
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters, c => c.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // Create a URL for the PDF blob
    const url = URL.createObjectURL(blob);

    // Open the PDF in a new tab for preview
    window.open(url, '_blank');

    // Optionally, if you want to download after preview, uncomment below:
    // saveAs(blob, 'report.pdf');
  });
}
previewExcelData: any[] = [];
showExcelPreview = false;

openExcelPreview() {
  // Prepare export data as in downloadExcel
  this.previewExcelData = this.users.map((user, idx) => {
    const { isEditing, ...rest } = user;
    return {
      Order: idx + 1,
      'User ID': rest['User ID'] || rest.username || '',
      'Full Name': rest['Full Name'] || ((rest.name || '') + ' ' + (rest.lastname || '')),
      'Date of Birth': rest['Date of Birth'] || rest.birthday || '',
      Age: rest.Age || rest.age || this.getAge(rest['Date of Birth'] || rest.birthday),
      Gender: rest.Gender || rest.gender || '',
      'Date of Registration': rest['Date of Registration'] || rest.createDate || '',
      'Registered By': rest['Registered By'] || rest.createBy || '',
      ...this.extraColumns.reduce((obj, col) => ({ ...obj, [col]: rest[col] }), {})
    };
  });
  this.showExcelPreview = true;
}

closeExcelPreview() {
  this.showExcelPreview = false;
}

}


interface TonUserModel {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  age: number;
  birthday: string;   // 'yyyy-MM-dd' format
  gender: string;
  createDate: string; // 'yyyy-MM-dd' format
  createBy: string;
  updateDate?: string;
  updateBy?: string;
  bdString?: string;
}

