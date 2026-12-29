// Linux user quotas. Never setuid. Updates only block limits.
#define _GNU_SOURCE
#include <sys/syscall.h>
#include <sys/quota.h>
#include <unistd.h>
#include <fcntl.h>
#include <pwd.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int request(int fd,int op,uid_t uid,struct dqblk *q){
 return syscall(SYS_quotactl_fd,fd,op,uid,q);
}
int main(int argc,char **argv){
 struct passwd *p;
 if(argc==1)p=getpwuid(getuid());
 else if(argc==3 && geteuid()==0)p=getpwnam(argv[1]);
 else return 2;
 if(!p||!p->pw_uid)return 2;
 int fd=open(p->pw_dir,O_RDONLY|O_DIRECTORY|O_NOFOLLOW);
 struct dqblk q={0};
 if(fd<0||request(fd,QCMD(Q_GETQUOTA,USRQUOTA),p->pw_uid,&q)){
  perror("Read user quota");return 1;
 }
 if(argc==3){
  char *end;
  unsigned long gb=strtoul(argv[2],&end,10);
  if(*end||!gb||gb>1000000)return 2;
  q.dqb_bhardlimit=q.dqb_bsoftlimit=gb*1000000000ULL/1024;
  q.dqb_valid=QIF_BLIMITS;
  if(request(fd,QCMD(Q_SETQUOTA,USRQUOTA),p->pw_uid,&q)||
     request(fd,QCMD(Q_GETQUOTA,USRQUOTA),p->pw_uid,&q)){
    perror("Apply quota");return 1;
  }
  if(q.dqb_bhardlimit!=gb*1000000000ULL/1024)return 3;
 }
 printf("%llu %llu\n",(unsigned long long)q.dqb_curspace,(unsigned long long)q.dqb_bhardlimit*1024);
 return 0;
}
