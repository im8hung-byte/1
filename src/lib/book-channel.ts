let version = 0;
let applying = false;

export function bookVersion() {
  return version;
}

export function setBookVersion(next: number) {
  version = next;
}

export function isApplyingBook() {
  return applying;
}

export function setApplyingBook(next: boolean) {
  applying = next;
}
