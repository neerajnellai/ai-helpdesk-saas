JAVA_HOME := /Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home
export JAVA_HOME

.PHONY: run build clean test

run:
	mvn spring-boot:run

build:
	mvn clean package -DskipTests

clean:
	mvn clean

test:
	mvn test
