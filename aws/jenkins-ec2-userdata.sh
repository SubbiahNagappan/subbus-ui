#!/bin/bash
set -e
exec > /var/log/user-data.log 2>&1

echo "== Installing Java + Jenkins =="
dnf install -y java-17-amazon-corretto
wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo
rpm --import https://pkg.jenkins.io/redhat-stable/jenkins.io-2023.key
dnf install -y jenkins
systemctl enable jenkins
systemctl start jenkins

echo "== Installing Docker =="
dnf install -y docker
systemctl enable docker
systemctl start docker
usermod -aG docker jenkins

echo "== Installing AWS CLI v2 =="
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip -q awscliv2.zip
./aws/install
rm -rf awscliv2.zip aws

echo "== Installing kubectl =="
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm kubectl

echo "== Installing eksctl =="
curl --silent --location "https://github.com/eksctl-io/eksctl/releases/latest/download/eksctl_Linux_amd64.tar.gz" | tar xz -C /tmp
mv /tmp/eksctl /usr/local/bin

echo "== Installing bun (for building the Storybook app) =="
curl -fsSL https://bun.sh/install | bash
ln -sf /root/.bun/bin/bun /usr/local/bin/bun
ln -sf /root/.bun/bin/bun /home/jenkins/.bun-bin 2>/dev/null || true

echo "== Restarting docker so jenkins group membership takes effect =="
systemctl restart docker

echo "== Done. Jenkins is running on port 8080. =="
echo "Get initial admin password: cat /var/lib/jenkins/secrets/initialAdminPassword"
