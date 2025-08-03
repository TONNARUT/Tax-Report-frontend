import { Component, OnInit, ChangeDetectorRef, NgZone, ViewChild,ElementRef } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
declare var bootstrap: any;
import * as $ from 'jquery';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-project1',
  templateUrl: './project1.component.html',
  styleUrls: ['./project1.component.scss']
})
export class Project1Component implements OnInit {
  //column names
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
  pageSize = 20; //default page size
  currentPage = 1; //default current page

  //add row method
  addRow() {
    const newRow: any = {isEditing:true}; //create empty row with isEdit is True
    this.allColumns.forEach(col => newRow[col] = '');// Initialize Each Column with an Empty Value prepare for user input
    this.users.push(newRow);//push new row to users array
    localStorage.setItem('users', JSON.stringify(this.users));//saves update to local storage
  }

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
    // Remove user
    this.users.splice(index, 1);
    localStorage.setItem('users', JSON.stringify(this.users));//update to local storage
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
    filtered = filtered.filter(user =>
      user['Gender']?.toLowerCase() === 'male' ||
      user['Gender']?.toLowerCase() === 'female'
    );
  } else {
    filtered = filtered.filter(user =>
      user['Gender']?.toLowerCase() === selected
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
    user['Registered By']?.toString().toLowerCase() === term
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

  getAge(dob: string): number | '' { //dob string expects a date of birth
    if (!dob) return ''; // return empty string if dob is not provided
    const birthDate = new Date(dob); //convert dob string to Date object
    const today = new Date(); //get todays date
    let age = today.getFullYear() - birthDate.getFullYear(); // get age in years
    const m = today.getMonth() - birthDate.getMonth(); //check month difference
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {  // if month is less than 0 or if month is 0 and day of month is less than birth date day, then age should be decremented by 1
      age--; //decrease age by 1
  }
  return age;
  }

  constructor(private cdr: ChangeDetectorRef, private ngZone: NgZone, private http:HttpClient) {
  }

  ngOnInit(): void {
    this.callApi()
    // const savedUsers = localStorage.getItem('users');
    // if (savedUsers) {
    //   this.users = JSON.parse(savedUsers);
    // } else {
      this.addRow();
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
    this.users.splice(this.deleteIndex, 1);
    this.deleteIndex = null;
    localStorage.setItem('users', JSON.stringify(this.users));
    // Adjust currentPage if needed
    const totalPages = Math.max(1, Math.ceil(this.users.length / this.pageSize));
    if (this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }
    // Hide modal using jQuery for Bootstrap 4
    (window as any).$ && (window as any).$('#exampleModal').modal('hide');
  }
}

  downloadExcel() {
    // Prepare export data with Order and Age columns in the correct order
    const exportData = this.users.map((user, idx) => {
      const { isEditing, ...rest } = user;
      return {
        Order: idx + 1,
        'User ID': rest['User ID'],
        'Full Name': rest['Full Name'],
        'Date of Birth': rest['Date of Birth'],
        Age: this.getAge(rest['Date of Birth']),
        Gender: rest['Gender'],
        'Date of Registration': rest['Date of Registration'],
        'Registered By': rest['Registered By'],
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

  newUser: any = {}; // holds form data for new user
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
  (window as any).$ && (window as any).$('#testModal').modal('show');
}

openEditUserModal(index: number) {
  this.isEditMode = true;
  this.selectedUserIndex = index;
  this.modalTitle = 'Edit User';
  this.modalButtonText = 'Save'; 
  this.newUser = { ...this.users[index] };
  (window as any).$ && (window as any).$('#testModal').modal('show');
}

todayString: string = new Date().toISOString().split('T')[0]; // 'yyyy-MM-dd'
saveNewUser() {
  // Format date fields to 'yyyy-MM-dd' before saving
  if (this.newUser['Date of Birth']) {
    const dob = new Date(this.newUser['Date of Birth']);
    this.newUser['Date of Birth'] = dob.toISOString().split('T')[0];
  }

  if (this.newUser['Date of Registration']) {
    const regDate = new Date(this.newUser['Date of Registration']);
    this.newUser['Date of Registration'] = regDate.toISOString().split('T')[0];
  }

  // Add new user
  if (this.selectedUserIndex === null) {
    this.users.push({ ...this.newUser, isEditing: false });
  }
  // Edit existing user
  else {
    this.users[this.selectedUserIndex] = { ...this.newUser, isEditing: false };
  }

  // Save to localStorage
  localStorage.setItem('users', JSON.stringify(this.users));

  // Reset modal
  this.newUser = {};
  this.selectedUserIndex = null;

  (window as any).$ && (window as any).$('#testModal').modal('hide'); // close modal
}

isEditMode: boolean = false;
toggleEditMode() {
  this.isEditMode = !this.isEditMode;
}
today: Date = new Date();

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
    this.users = response.map(user => ({
      'User ID': user.id,
      'Full Name': `${user.name} ${user.lastname}`,
      // Assuming you don't have Date of Birth, you can skip or add a placeholder
      'Date of Birth': '', // or null or 'N/A'
      'Age': user.age,  // or calculate if you have DOB
      'Gender': user.gender,
      'Date of Registration': user['create date'],  // watch out for spaces, better use user['create date'] or user.create_date depending on API
      'Registered By': user['create by']
    }));
  });


}

}

