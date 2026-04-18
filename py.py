import random 
n = int (input())
a = [[random.randint(1,100) for j in range (n)] for i in range(n)]

for i in range (n):
    for j in range(n):
        a [i][j] = random.randint(1,100)
        print(a[i][j] , end=" ")
    print()


maxel = a[0][0]
maxel1 = a[0][0]
s = 0
k = 0
ar = 0
gr = 1
s1 = 0
k1= 0 
ar1 = 0
gr1= 1
for i in range (n):
    for j in range(n):
        
        if i >=j and j<=n+1:
            s1 += a[i][j]
            k1 += 1
            ar1 += a[i][j]
            gr1 *=a[i][j]
            print ( "gr", a[i][j])
            if a[i][j]>maxel:
                maxel= a[i][j]
                
for i in range (n):
    for j in range(n):
        
        if i<=j and j<=n+1:
            s += a[i][j]
            k += 1
            ar += a[i][j]
            gr *=a[i][j]
            print ( "ar" ,a[i][j])
            if a[i][j]>maxel1:
                maxel1= a[i][j]



        
        

ar1 = ar1/k1
gr1 = gr1**(1/k1)

ar = ar/k
gr = gr**(1/k)
print (s1, ar1 , gr1 , k1, maxel)
print (s, ar , gr , k, maxel1)
